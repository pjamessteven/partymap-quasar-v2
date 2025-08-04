<template>
  <div
    class="flex column no-wrap q-pr-xl"
    :class="$q.screen.lt.sm ? 'q-px-md' : 'q-px-lg'"
  >
    <q-list dark bordered separator style="max-width: 318px">
      <router-link
        v-for="artist in paginatedArtists"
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
      class="row items-center justify-between q-mt-sm"
      style="max-width: 318px"
      v-if="totalPages > 1 || (currentPage === totalPages && hasNext)"
    >
      <q-btn
        dense
        flat
        round
        icon="navigate_before"
        :disable="currentPage === 1"
        @click="prevPage"
      />
      <div class="text-caption" v-if="artists && artists.length > 0">
        {{ currentPage }} / {{ totalPages }}
      </div>
      <q-btn
        dense
        flat
        round
        icon="navigate_next"
        :disable="currentPage === totalPages && !hasNext"
        @click="nextPage"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Artist } from 'src/types/autogen_types';
import { ref, computed, watch } from 'vue';

interface Props {
  hasNext: boolean;
  artists?: Artist[];
  loadMore: () => void;
  size: 'sm' | 'md' | 'lg';
  perPage: number;
}
const props = withDefaults(defineProps<Props>(), {
  hasNext: () => false,
  artists: () => [],
  size: () => 'lg',
  perPage: () => 10,
});

const currentPage = ref(1);

const totalPages = computed(() => {
  if (!props.artists || props.artists.length === 0) {
    return 1;
  }
  return Math.ceil(props.artists.length / props.perPage);
});

const paginatedArtists = computed(() => {
  if (!props.artists) {
    return [];
  }
  const start = (currentPage.value - 1) * props.perPage;
  const end = start + props.perPage;
  return props.artists.slice(start, end);
});

watch(
  () => props.artists,
  () => {
    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value;
    }
  }
);

function prevPage() {
  if (currentPage.value > 1) {
    currentPage.value--;
  }
}

function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
  } else if (props.hasNext) {
    props.loadMore();
  }
}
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
