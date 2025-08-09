<template>
  <div
    class="sidebar-component-wrapper"
    :style="$q.screen.lt.md && computedSidebarOpacity"
  >
    <ExploreView v-if="$q.screen.lt.sm" />
    <Transition
      appear
      :enter-active-class="'animated slideInLeft'"
      :leave-active-class="'animated slideOutLeft'"
      v-if="$q.screen.gt.sm"
    >
      <SideBar class="sidebar-component" />
    </Transition>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  defineAsyncComponent,
  onBeforeMount,
  onMounted,
  nextTick,
  onActivated,
  onDeactivated,
} from 'vue';
import { onBeforeRouteUpdate } from 'vue-router';
import { useQuasar } from 'quasar';
import { storeToRefs } from 'pinia';
import SideBar from 'components/SideBar/SideBar.vue';
import ExploreView from 'src/components/SideBar/ExploreView/ExploreView.vue';
import { useMapStore } from 'src/stores/map';
import { useMainStore } from 'src/stores/main';
import { isConstructorDeclaration } from 'typescript';

const overlayOpacityTransition = ref(true);
const eventPageTransition = ref(false);
const isMainMapLoaded = ref(false);
const show = ref(false);

const $q = useQuasar();

const mapStore = useMapStore();
const { blockUpdates, focusMarker, peekMap, currentMapStyleUrl } =
  storeToRefs(mapStore);

const mainStore = useMainStore();
const { sidebarOpacity } = storeToRefs(mainStore);

onBeforeRouteUpdate((to, from, next) => {
  if (
    (from.name === 'ExplorePage' && to.name !== 'ExplorePage') ||
    (from.name === 'BrowseEventDateList' && to.name !== 'BrowseEventDateList')
  ) {
    blockUpdates.value = true;
    // blockUpdates is re-enabled in Map.vue at map.
  }
  if (to.name === 'ExplorePage') {
    sidebarOpacity.value = 1;
    setTimeout(() => {
      overlayOpacityTransition.value = true;
    }, 500);
  }

  if (to.name === 'EventPage') {
    sidebarOpacity.value = 0;
    overlayOpacityTransition.value = false;
    if (from.name === 'ExplorePage') {
      // dont transition to eventpage from explore/artist pages on desktop
      eventPageTransition.value = true;
    } else {
      eventPageTransition.value = false;
    }
  }
  if (from.name === 'EventPage') {
    sidebarOpacity.value = 1;
    // focusMarker is set null here so we can transition out the event page in EventPage.vue onBeforeRouteLeave
    // before the map starts to move
    focusMarker.value = null;
    if (to.name === 'ExplorePage') {
      // dont transition to eventpage from explore/artist pages on desktop
      eventPageTransition.value = true;
    } else {
      eventPageTransition.value = false;
    }
  }

  nextTick(() => {
    next();
  });
});

onMounted(() => {
  console.log('SIDEBAR MOUNTED');
});

onActivated(() => {
  show.value = true;
});

onDeactivated(() => {
  show.value = false;
});

const computedSidebarOpacity = computed(() => {
  return `opacity: ${sidebarOpacity.value}`;
});
</script>

<style lang="scss">
.body--dark {
  .sidebar-component-wrapper {
    .sidebar-overlay {
      background: black;
    }
  }
}
.body--light {
  .sidebar-component-wrapper {
    .sidebar-overlay {
      background: white;
    }
  }
}

.sidebar-overlay {
  opacity: 1;
  transition: opacity 0.3s ease;
  z-index: 103;
  position: absolute;
  height: 100%;
  width: 100%;
  pointer-events: none;
  margin-top: calc(0px - var(--safe-area-inset-top)) !important;
}

.sidebar-component-wrapper {
  position: relative;
  height: 100%;
  pointer-events: none !important;
  .sidebar-component {
    z-index: 104;
    opacity: 1;
    // transition: opacity 0.3s ease;

    &.hide {
      pointer-events: none;
      display: none;
    }
  }
}

@media only screen and (max-width: 1023px) {
  .body--dark {
  }
  .body--light {
  }

  .sidebar-component-wrapper {
    position: unset;
    height: unset;
    transition: opacity 0.3s ease;
    // will-change: opacity; breaks blur on controls
    //transform: translate3d(0, 0, 0);
  }
}
@media only screen and (min-width: 600px) and (max-width: 1023px) {
}
</style>
