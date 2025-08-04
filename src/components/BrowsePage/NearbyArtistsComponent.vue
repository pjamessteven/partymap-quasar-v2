<template>
  <div
    class="flex column no-wrap q-pr-xl"
    :class="$q.screen.lt.sm ? 'q-px-md' : 'q-px-lg'"
  >
    <q-list dark bordered separator style="max-width: 318px">
      <router-link
        v-for="artist in $props.artists"
        :key="artist.id"
        class="artist-head-link"
        style="text-decoration: none; color: inherit"
        :to="{
          name: 'ArtistPage',
          params: { id: artist.id },
          query: {
            name: artist.name.replace(/ /g, '_'),
            thumb_xs_url: artist?.media_items?.[0]?.thumb_xs_url,
          },
        }"
      >
        <q-item clickable v-ripple>
          <q-item-section>
            <q-item-label>{{ artist.name }}</q-item-label>
            <q-item-label caption>Caption</q-item-label>
          </q-item-section>
        </q-item>
      </router-link>
    </q-list>

    <div
      v-if="hasNext"
      class="flex justify-center items-center t3 link-hover q-ml-md"
      style="width: 128px"
    >
      <q-spinner-ios
        :thickness="2"
        :color="$q.dark.isActive ? 'white' : 'black'"
        size="2em"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Artist } from 'src/types/autogen_types';

interface Props {
  hasNext: boolean;
  artists?: Artist[];
  loadMore: () => void;
  size: 'sm' | 'md' | 'lg';
  perPage: Number;
}
const props = withDefaults(defineProps<Props>(), {
  hasNext: () => false,
  artists: () => [],
  size: () => 'lg',
  perPage: () => 10,
});
</script>

<style lang="scss" scoped>
@mixin decreasing-z-index($items: 10, $start-index: $items) {
  $current-index: $start-index;

  @for $i from 1 through $items {
    &:nth-child(#{$i}) {
      z-index: $current-index;
    }
    $current-index: $current-index - 1;
  }
}

.body--dark {
  .pagination-icon {
    :deep(.q-icon) {
      background: black;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
  }
}
.body--light {
  .pagination-icon {
    :deep(.q-icon) {
      border: 1px solid rgba(0, 0, 0, 0.1);
      background: white;
    }
  }
}

.scroll-area-wrapper {
  position: relative;
  width: 100%;
  overflow: hidden;
  .artist-scroll-area {
    // margin-top: -15px;
    height: 198px;
    width: 100%;
    /*
    mask-image: linear-gradient(
      to left,
      transparent 0px,
      white 32px,
      white calc(100% - 16px),
      transparent 100%
    );*/
    &.size-md {
      height: 172px;
    }
    .artist-head {
      @include decreasing-z-index(199);
    }
  }
  .pagination-icon {
    z-index: 100;
    height: 154px;
    display: flex;
    align-items: center;
    :deep(.q-icon) {
      border-radius: 100%;
    }
  }
}

@media only screen and (max-width: 599px) {
  .scroll-area-wrapper {
  }
}
</style>
