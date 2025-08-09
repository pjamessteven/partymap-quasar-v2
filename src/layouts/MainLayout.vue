<template>
  <div class="main-layout">
    <q-no-ssr>
      <MainMap
        :key="currentMapStyleUrl"
        v-if="
          (isMainMapLoaded &&
            ($route.name === 'ExplorePage' || $route.name === 'EventPage')) ||
          $q.screen.lt.sm
        "
      />
    </q-no-ssr>
    <div
      class="mobile-location-overlay"
      v-if="$route.name === 'BrowseHome' && $q.screen.lt.sm"
    >
      <LocationIndicator v-if="false" />
    </div>
    <div
      class="overlay"
      :class="overlayOpacityTransition ? 'overlay-transition' : ''"
      :style="computedOverlayStyle"
      @click="clickOverlay()"
    />
    <div class="main-inner-layout">
      <q-no-ssr>
        <MenuBar class="menubar" />
      </q-no-ssr>

      <DesktopSearchComponent
        class="controls-component"
        v-if="$route.meta.showControls"
        :overlayingMap="
          (!showPanelBackground && $q.screen.lt.sm) ||
          ($q.screen.gt.xs && route.name === 'ExplorePage')
        "
        :class="{
          'explore-view': $route.name === 'ExplorePage',
        }"
      />
      <!--
      <div
        class="sidebar-component-wrapper"
        :style="$q.screen.lt.md && computedSidebarOpacity"
      >
        <Transition
          appear
          :enter-active-class="
            $q.screen.gt.xs ? 'animated  fadeIn' : 'animated fadeIn'
          "
          :leave-active-class="
            $q.screen.gt.xs ? 'animated slideOutDown' : undefined
          "
        >
          <MobileSideBar
            class="sidebar-component"
            v-if="$q.screen.lt.md"
            :class="{ hide: $q.screen.lt.md && $route.name === 'EventPage' }"
          />
        </Transition>
        <Transition
          appear
          :enter-active-class="'animated slideInLeft'"
          :leave-active-class="'animated slideOutLeft'"
          v-if="$q.screen.gt.sm && $route.name === 'ExplorePage'"
        >
          <SideBar
            class="sidebar-component"
            v-show="
              $route.name === 'ExplorePage' ||
              ($q.screen.gt.lg && desktopSidebarShowing)
            "
          />
        </Transition>
        <div
          v-show="
            $q.screen.lt.sm || ($q.screen.gt.xs && $route.name == 'ExplorePage')
          "
          class="sidebar-overlay"
          :style="computedSidebarOverlayStyle"
        />
      </div>
-->
      <!-- There's two router views beca   we want different transitions for different pages
  and we're lazy... -->

      <router-view
        key="1"
        name="event"
        v-slot="{ Component }"
        class="main-layout-router event-router"
        v-bind:class="{
          'mobile-map-view-router': $q.screen.lt.sm,
          'peek-map': peekMap,
        }"
      >
        <Transition
          :name="eventPageTransition && !disableAnimations ? 'event-page' : ''"
          :mode="
            eventPageTransition && !disableAnimations ? 'out-in' : undefined
          "
          :enter-active-class="
            eventPageTransition ? undefined : 'animated fadeIn'
          "
          :leave-active-class="
            eventPageTransition ? undefined : 'animated fadeOut'
          "
        >
          <component :is="Component" />
        </Transition>
      </router-view>

      <router-view
        v-if="$q.screen.gt.xs"
        key="2"
        v-slot="{ Component, route }"
        class="main-layout-router"
        v-bind:class="{
          'mobile-map-view-router': $q.screen.lt.sm,
        }"
      >
        <transition
          :enter-active-class="
            route.name === 'ExplorePage'
              ? $q.screen.gt.xs
                ? 'animated slideInLeft'
                : 'animated slideInBottom'
              : undefined
          "
          :leave-from-class="
            route.name === 'ExplorePage'
              ? $q.screen.gt.xs
                ? 'animated slideOutLeft'
                : 'animated slideOutBottom'
              : undefined
          "
          :mode="route.name === 'ExplorePage' ? 'out-in' : undefined"
        >
          <keep-alive
            :max="1"
            :include="[
              'BrowsePage',
              'FeaturedEvents',
              'BrowseEventDateList',
              'CountryRegionList',
              'UserPage',
              'ExplorePage',
            ]"
          >
            <component :is="Component" />
          </keep-alive>
        </transition>
      </router-view>
      <MobileSwipePanel v-if="$q.screen.lt.sm">
        <router-view
          key="2"
          v-slot="{ Component, route }"
          class="mobile-panel-router"
        >
          <transition
            :enter-active-class="
              route.name === 'ExplorePage'
                ? $q.screen.gt.xs
                  ? 'animated slideInLeft'
                  : 'animated slideInBottom'
                : undefined
            "
            :leave-from-class="
              route.name === 'ExplorePage'
                ? $q.screen.gt.xs
                  ? 'animated slideOutLeft'
                  : 'animated slideOutBottom'
                : undefined
            "
            :mode="route.name === 'ExplorePage' ? 'out-in' : undefined"
          >
            <keep-alive
              :max="1"
              :include="[
                'BrowsePage',
                'FeaturedEvents',
                'BrowseEventDateList',
                'CountryRegionList',
                'UserPage',
                'ExplorePage',
              ]"
            >
              <component :is="Component" />
            </keep-alive>
          </transition>
        </router-view>
      </MobileSwipePanel>
      <NavigationBar
        class="nav-bar mobile"
        v-if="$q.screen.lt.sm"
        :style="
          (sidebarOpacity && $route.name === 'EventPage') ||
          $route.name === 'ExplorePage' ||
          $route.name === 'UserPage' ||
          $route.name === 'ActivityPage' ||
          $route.name === 'BrowsePage' ||
          $route.name === 'BrowseHome' ||
          $route.name === 'FeaturedEvents' ||
          $route.name === 'BrowseEventDateList' ||
          $route.name === 'CountryRegionList'
            ? ''
            : 'display: none'
        "
      />
    </div>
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
} from 'vue';
import { useRoute, onBeforeRouteUpdate } from 'vue-router';
import { Screen, useQuasar } from 'quasar';
import { storeToRefs } from 'pinia';
import SideBar from 'components/SideBar/SideBar.vue';
import MenuBar from 'components/MenuBar/MenuBar.vue';
import NavigationBar from 'src/components/NavigationBar.vue';

import DesktopSearchComponent from '../components/Controls/DesktopSearchComponent.vue';
import LocationIndicator from '../components/LocationIndicator.vue';
import { useMapStore } from 'src/stores/map';
import { useMainStore } from 'src/stores/main';
import { useEventStore } from 'src/stores/event';
import { i18n } from 'src/boot/i18n.ts';
import MobileSwipePanel from 'src/components/MobileSwipePanel.vue';

const MainMap = defineAsyncComponent(
  () => import('/src/components/MainMap/MainMap.vue'),
);

const overlayOpacityTransition = ref(true);
const eventPageTransition = ref(false);
const isMainMapLoaded = ref(false);

const $q = useQuasar();
const route = useRoute();

const mapStore = useMapStore();
const { blockUpdates, focusMarker, peekMap, currentMapStyleUrl } =
  storeToRefs(mapStore);

const mainStore = useMainStore();
const { setLocale } = mainStore;
const {
  desktopSidebarShowing,
  showSidebar,
  overlayOpacity,
  showPanel,
  showPanelBackground,
  sidebarPanel,
  sidebarOpacity,
  disableAnimations,
  sidebarMinimized,
} = storeToRefs(mainStore);

const eventStore = useEventStore();
const { event } = storeToRefs(eventStore);

function clickOverlay() {
  showPanel.value = false;
  sidebarPanel.value = 'explore';
}

onBeforeRouteUpdate((to, from, next) => {
  if (to.name === 'EventPage' || to.name === 'ExplorePage') {
    isMainMapLoaded.value = true;
  }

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

onBeforeMount(() => {
  // set date locale (best locale is chosen in i18n.ts boot file)
  setLocale(i18n.global.locale.value);
});

defineOptions({
  preFetch: async ({ store, currentRoute, ssrContext }) => {
    if (process.env.SERVER) {
      const mainStore = useMainStore(store);
      // set date locale (best locale is chosen in i18n.ts boot file)
      mainStore.setLocale(i18n.global.locale.value);
    }
    return;
  },
});

onMounted(() => {
  if (route.name === 'EventPage' || route.name === 'ExplorePage') {
    isMainMapLoaded.value = true;
  }
  mainStore.loadIpInfo();
});

const computedSidebarOpacity = computed(() => {
  return `opacity: ${sidebarOpacity.value}`;
});

const computedSidebarOverlayStyle = computed(() => {
  if (!showPanelBackground.value) {
    return 'opacity: 0; pointer-events: none!important; ';
  } else {
    return 'opacity: 1';
  }
});

const computedOverlayStyle = computed(() => {
  if (route.name === 'EventPage') {
    if ($q.screen.lt.sm) {
      if ($q.dark.isActive) {
        return `opacity: ${overlayOpacity.value}; background: linear-gradient(black, black 50%, #060606 50%, #060606 100%)!important`;
      } else {
        return `opacity: ${overlayOpacity.value}; background: linear-gradient(black, black 50%, #f5f5f5 50%, #f5f5f5 100%)!important`;
      }
    } else {
      if ($q.dark.isActive) {
        return `opacity: ${overlayOpacity.value}; background: black!important`;
      } else {
        return `opacity: ${overlayOpacity.value}; background: #f5f5f5!important`;
      }
    }
  } else {
    if ($q.screen.lt.sm) {
      if (mainStore.showPanelBackground && route.name !== 'EventPage') {
        return 'opacity: 1; pointer-events: all';
      } else {
        return 'opacity:0';
      }
    }
    if (
      route.name !== 'ExplorePage' &&
      route.meta.mapOverlay === false &&
      $q.screen.gt.xs
    )
      return 'opacity: 1; pointer-events: all';
    else return 'opacity: 0';
  }
});
</script>
<script lang="ts">
import { i18n, setI18nLanguage, loadLocaleMessages } from 'src/boot/i18n.ts';
import { gt } from 'lodash';
export default {
  async beforeRouteEnter(to, from, next) {
    const routeLocale = to.params.lang;

    let userLangPref;
    if (process.env.CLIENT) {
      userLangPref = localStorage.getItem('languagePref');
    }

    const locale = routeLocale || userLangPref;
    // set i18n language
    if (locale) {
      await loadLocaleMessages(i18n, locale as string);
      setI18nLanguage(i18n, locale as string);
    }
    if (userLangPref) {
      next((vm: any) => {
        /*
        vm.$router.replace({
          ...to,
          params: { ...to.params, lang: userLangPref },
        });
        */
      });
    } else {
      next();
    }
  },
};
</script>
<style lang="scss">
.body--dark {
  .main-layout {
    .sidebar-component-wrapper {
      .sidebar-overlay {
        background: black;
      }
    }

    .overlay {
      //background: linear-gradient($bi-2, $bi-2 62px, black 62px, black);
      background: black;
      //background: linear-gradient(transparent 5%, white 15%);
      /*
      background: linear-gradient(
        rgba(0, 0, 0, 0.78) 0px,
        rgba(0, 0, 0, 0.78) 64px,
        rgba(0, 0, 0, 0.58) 128px,
        rgba(0, 0, 0, 0) calc(100% - 256px),
        rgba(0, 0, 0, 0.78) 100%
      );
      */
    }
  }
}
.body--light {
  .main-layout {
    .overlay {
      //background: linear-gradient(#fafafa, #fafafa 64px, white 64px, white);
      background: white;
      //backdrop-filter: blur(2px);
      //background: linear-gradient(transparent 5%, white 15%);
      /*
      background: linear-gradient(
        rgba(0, 0, 0, 0.48) 0px,
        rgba(0, 0, 0, 0.48) 64px,
        rgba(0, 0, 0, 0.3) 128px,
        rgba(0, 0, 0, 0) calc(100% - 256px),
        rgba(0, 0, 0, 0.48) 100%
      );*/
    }
    .sidebar-component-wrapper {
      .sidebar-overlay {
        background: white;
      }
    }
  }
}

.main-layout {
  height: 100%;
  width: 100%;
  position: relative;
  overflow: hidden;

  .overlay {
    z-index: 103;
    position: absolute;
    height: 100%;
    width: 100%;
    opacity: 0;
    pointer-events: none;
    //will-change: auto;
    cursor: grab;
    transition: all 0.35s ease-in;
    &.overlay-transition {
      transition: opacity 0.4s;
    }
    @supports (font: -apple-system-body) and (-webkit-appearance: none) {
      -webkit-backface-visibility: hidden;
      -webkit-transform: translate3d(0, 0, 0);
      // translate3d is a hack for safari to force gpu rendering of blur()
    }
  }
  .main-inner-layout {
    height: 100%;
    pointer-events: none;
    width: 100%;
    // android
    @supports ((top: var(--safe-area-inset-top))) {
      @media only screen and (max-width: 599px) {
        padding-top: var(--safe-area-inset-top);
      }
    }
    // ios specific top padding
    @supports (
      (top: var(--safe-area-inset-top)) and (font: -apple-system-body) and
        (-webkit-appearance: none)
    ) {
      @media only screen and (max-width: 599px) {
        padding-top: calc(var(--safe-area-inset-top) - 8px);
      }
    }

    @supports (top: var(--safe-area-inset-bottom)) {
      // we only really care about bottom padding when it's overlaying the nav bar
      //padding-bottom: calc(var(--safe-area-inset-bottom) - 16px);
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

    .menubar {
      width: 100%;
      min-height: 62px !important;
      position: absolute;

      pointer-events: none;
      z-index: 4500;
    }
    .menubar-logo {
      position: absolute;
      z-index: 1000;
    }
    .controls-mobile {
      position: absolute;
      z-index: 103;
      top: 64px;
      width: 100%;
    }
    .controls-component {
      z-index: 5000;
      transition: transform 0.3s;
      transform: translate3d(-150px, 0, 0);
      padding-left: min(50vw, 584px);
      padding-right: 36px;
      position: absolute;
      top: calc(8px + var(--safe-area-inset-top));
      // transform: translate3d(calc(100vw / 2 - calc(633px / 2) + 100px), 0, 0);
      &.explore-view {
        transform: translate3d(-0px, 0, 0);
      }
    }
    .nav-bar {
      &.mobile {
        display: none;
      }
    }
    .sidebar-component-wrapper {
      position: relative;
      height: 100%;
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
    .main-layout-router {
      position: absolute;
      height: 100%;
      width: 100%;
      z-index: 106;
      top: 0px;
      pointer-events: all;
    }
    .event-router {
      z-index: 4000 !important;

      pointer-events: none;
    }

    .mobile-map-view-router {
      z-index: 106;
    }
    .nav-bar {
      z-index: 3000 !important;
      opacity: 1;
      transition: opacity 4s;
    }
  }
  .mobile-location-overlay {
    position: absolute;
    height: 100%;
    width: 100%;
    padding-top: calc(128px + var(--safe-area-inset-top));
    background: linear-gradient(
      rgba(0, 0, 0, 0),
      rgba(0, 0, 0, 0.2) calc(148px + var(--safe-area-inset-top)),
      rgba(0, 0, 0, 1)
    );
  }
}

@media only screen and (min-width: 600px) {
  // basic CSS transitions for desktop EventPage
  // mobile uses fancy useMotion/useGesture packages

  .event-page-enter-active {
    transform: translate3d(0, 0, 0) !important;
    transition: transform 0.3s ease-in-out;
    z-index: 5000;
    //opacity: 1;
  }

  .event-page-enter-from {
    transform: translate3d(0, 100vh, 0) !important;
  }

  .event-page-leave-to {
    z-index: 5000;

    transform: translate3d(
      0,
      calc(100vh - Max(calc((100vh - 66vh) - 64px), 0px)),
      0
    ) !important;
    transition: transform 0.2s ease-in-out !important;

    //opacity: 0;
  }
}
@media only screen and (max-width: 1023px) {
  .body--dark {
    .main-layout {
      .overlay {
        background: black;
      }
    }
  }
  .body--light {
    .main-layout {
      .overlay {
        background: white;
      }
    }
  }

  .main-layout {
    .mobile-panel-router {
      position: absolute;
      height: 100%;
      width: 100%;
      z-index: 106;
      top: 0px;
      pointer-events: all;
    }
    .main-layout-router {
      padding-top: calc(62px + var(--safe-area-inset-top));
      // ios specific top padding
      @supports (
        (top: var(--safe-area-inset-top)) and (font: -apple-system-body) and
          (-webkit-appearance: none)
      ) {
        padding-top: calc(62px + var(--safe-area-inset-top) - 8px);
      }

      @supports (top: var(--safe-area-inset-bottom)) {
        // we only really care about bottom padding when it's overlaying the nav bar
        // padding-bottom: calc(var(--safe-area-inset-bottom) - 16px);
      }
    }

    .main-inner-layout {
      .nav-bar {
        &.mobile {
          display: unset;
        }
      }
      .controls-component {
        position: absolute;
        padding-left: 16px;
        padding-right: 16px;

        width: 100vw;
        max-width: 100vw;
        transform: unset;
        &.explore-view {
          transform: unset;
        }
        // android
        @supports ((top: var(--safe-area-inset-top))) {
          top: calc(44px + var(--safe-area-inset-top));
        }
        // ios specific padding
        @supports (
          (top: var(--safe-area-inset-top)) and (font: -apple-system-body) and
            (-webkit-appearance: none)
        ) {
          top: calc(44px + var(--safe-area-inset-top));
        }
      }
      .sidebar-component-wrapper {
        position: unset;
        height: unset;
        transition: opacity 0.3s ease;
        // will-change: opacity; breaks blur on controls
        //transform: translate3d(0, 0, 0);
      }
    }
  }
  .native-mobile {
    .main-inner-layout {
      // ios specific padding for capcaitor app
      .controls-component {
        @supports (
          (top: var(--safe-area-inset-top)) and (font: -apple-system-body) and
            (-webkit-appearance: none)
        ) {
          top: calc(48px + var(--safe-area-inset-top) - 8px);
        }
      }
    }
  }
}
@media only screen and (min-width: 600px) and (max-width: 1023px) {
  .native-mobile {
    .main-inner-layout {
      // ios specific padding for capcaitor app
      .controls-component {
        @supports (
          (top: var(--safe-area-inset-top)) and (font: -apple-system-body) and
            (-webkit-appearance: none)
        ) {
          top: calc(48px - 8px);
        }
      }
    }
  }
}
</style>
