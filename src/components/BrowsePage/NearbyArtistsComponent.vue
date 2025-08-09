<template>
  <div
    class="nearby-artists flex column grow no-wrap"
    style="position: relative"
  >
    <div
      class="row nearby-artists-list"
      :class="{ 'q-px-md': $q.screen.gt.xs }"
    >
      <q-list
        class="col"
        v-if="!loading && artists?.length > 0"
        separator
        style="max-width: 318px"
      >
        <router-link
          v-for="artist in paginatedArtists.slice(0, 5)"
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
            <q-item-section avatar>
              <q-avatar
                :icon="
                  artist?.media_items?.[0]?.thumb_xs_url?.length > 0
                    ? undefined
                    : 'mdi-account-music-outline'
                "
                class="b3"
              >
                <img
                  v-if="artist?.media_items?.[0]?.thumb_xs_url?.length > 0"
                  :src="artist?.media_items?.[0]?.thumb_xs_url"
                />
              </q-avatar>
            </q-item-section>
            <q-item-section>
              <q-item-label class="bold inter">{{ artist.name }} </q-item-label>
              <q-item-label caption class="ellipsis t3">{{
                artist.disambiguation || artist.area
              }}</q-item-label>
            </q-item-section>
          </q-item>
        </router-link>
      </q-list>
      <q-list
        class="col"
        v-if="!loading && artists?.length > 0"
        separator
        style="max-width: 318px"
      >
        <router-link
          v-for="artist in paginatedArtists.slice(5, 10)"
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
            <q-item-section avatar>
              <q-avatar
                :icon="
                  artist?.media_items?.[0]?.thumb_xs_url?.length > 0
                    ? undefined
                    : 'mdi-account-music-outline'
                "
                class="b3"
              >
                <img
                  v-if="artist?.media_items?.[0]?.thumb_xs_url?.length > 0"
                  :src="artist?.media_items?.[0]?.thumb_xs_url"
                />
              </q-avatar>
            </q-item-section>
            <q-item-section>
              <q-item-label class="bold inter">{{ artist.name }}</q-item-label>
              <q-item-label caption class="ellipsis t3">{{
                artist.disambiguation || artist.area
              }}</q-item-label>
            </q-item-section>
          </q-item>
        </router-link>
      </q-list>
      <div
        class="flex column items-center justify-center t3 grow"
        v-if="(!artists || artists.length === 0) && !loading"
      >
        <q-icon name="mdi-emoticon-sad-outline" size="2em" class="q-mb-md" />
        {{ $t('nearby_view.no_artists_in_area') }}
      </div>
    </div>

    <div
      class="row items-center justify-end q-mt-sm q-mb-md q-mr-md"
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
      <!--
      <div class="text-caption" v-if="artists && artists.length > 0">
        {{ currentPage }} / {{ totalPages }}
      </div>
      -->
      <q-btn
        dense
        flat
        round
        icon="navigate_next"
        :disable="currentPage === totalPages && !hasNext"
        @click="nextPage"
      />
    </div>
    <InnerLoading v-if="loading" :solid="false" />
  </div>
</template>

<script setup lang="ts">
import { Artist } from 'src/types/autogen_types';
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import InnerLoading from 'src/components/InnerLoading.vue';

const { t: $t } = useI18n();

interface Props {
  hasNext: boolean;
  artists?: Artist[];
  loadMore: () => void;
  loading: boolean;
  perPage: number;
}
const props = withDefaults(defineProps<Props>(), {
  hasNext: () => false,
  artists: () => [],
  perPage: () => 10,
  loading: () => false,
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
  },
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
    currentPage.value++;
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
.nearby-artists {
  position: relative;
  .nearby-artists-list {
    min-height: 280px;
  }
}

@media only screen and (max-width: 599px) {
  .scroll-area-wrapper {
  }
}
</style>
