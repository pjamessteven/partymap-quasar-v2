<template>
  <div
    class="nearby-page flex column grow no-wrap"
    style="height: 100%; width: 100%; max-width: 100%"
  >
    <div class="scroll-stuff flex column">
      <div
        v-if="false"
        class="flex no-wrap"
        :class="{
          'justify-start row q-pl-md q-pr-sm q-mt-lg q-mb-md': $q.screen.lt.sm,
        }"
        style="width: 100%"
      >
        <div
          class="flex row no-wrap items-center"
          style="max-width: 100%"
          :class="{ 'grow  justify-start': $q.screen.lt.sm }"
        >
          <q-btn
            flat
            class=""
            :class="{
              'q-mr-sm q-pa-sm': $q.screen.lt.sm,
              'q-pa-md q-ml-md q-mr-xs ': $q.screen.gt.xs,
            }"
            @click.stop="() => getFineLocation()"
            :style="
              $q.screen.gt.xs
                ? 'margin-left: -8px; border-radius: 100px!important;'
                : 'margin-left: 0px; border-radius: 100px!important;'
            "
            :loading="userLocationLoading"
          >
            <template v-slot:default>
              <div v-if="!userLocationLoading" class="flex">
                <q-icon
                  name="mdi-crosshairs-gps"
                  class=""
                  size="sm"
                  v-if="fineLocation && !currentLocationFromSearch"
                />
                <q-icon size="sm" name="mdi-crosshairs" class="" v-else />
              </div>
              <div v-else style="position: relative" class="flex">
                <q-icon size="sm" style="z-index: 1" name="mdi-crosshairs" />
                <q-icon
                  size="sm"
                  style="z-index: 2; left: 0px"
                  class="animated infinite flash slowest absolute"
                  name="mdi-crosshairs-gps"
                />
              </div>
              <q-tooltip
                style="font-size: 1em !important"
                :content-class="
                  $q.dark.isActive
                    ? 'bg-black text-white'
                    : 'bg-white text-black'
                "
                :offset="[10, 10]"
              >
                <span v-if="!fineLocation">
                  {{ $t('nearby_view.improve_location') }}
                </span>
                <span v-else>
                  {{ $t('nearby_view.improve_location') }}
                </span>
              </q-tooltip>
            </template>
          </q-btn>
          <div class="ellipsis text-h5 q-mr-sm" v-if="$q.screen.gt.sm">
            <span class="metropolis bold">
              {{ $t('nearby_view.upcoming_in') }}
            </span>
          </div>
          <NearbyCountrySelect />
        </div>
      </div>

      <div class="" v-if="$q.screen.lt.sm && false">
        <div class="separator" />
      </div>
      <div
        class="flex message"
        :class="{
          ' q-mt-sm q-mb-md': $q.screen.gt.xs,
          'q-mx-lg q-mb-sm q-pb-xs': $q.screen.gt.sm,
          'q-mx-md q-mt-md ': $q.screen.lt.md,
        }"
        @click="showMessage = !showMessage"
      >
        <div
          class="flex grow no-wrap justify-start t3 metropolis text-large bold items-start"
        >
          <div class="flex">
            Welcome to the universal directory of festivals and gatherings!
          </div>
          <q-icon
            class="q-ml-md"
            size="1.2rem"
            :name="!showMessage ? 'mdi-menu-down' : 'mdi-menu-up'"
          />
        </div>
        <div
          v-if="showMessage"
          class="flex column items-start justify-start grow t2 inter q-mt-md q-mb-sm"
        >
          <div
            :class="{
              'text-large  ': $q.screen.gt.xs,
            }"
          >
            {{ $t('nearby_view.message_1') }}

            <p />
            {{ $t('nearby_view.message_2') }}

            <p />
            {{ $t('nearby_view.message_3') }}

            &#128526;

            <p />
            - Pete
          </div>
          <div
            class="flex q-gutter-md q-mt-sm"
            v-if="!$q.platform.is.nativeMobile"
          >
            <a
              href="https://apps.apple.com/in/app/partymap/id6473246623"
              target="_blank"
              class="app-link"
              style="text-decoration: none !important"
              @click.stop
            >
              <div class="appstore-wrapper flex items-center q-py-sm q-px-md">
                <q-icon name="mdi-apple" size="1.5rem" class="q-mr-sm" />
                <!--PartyMap on the App Store-->
                <span style="text-decoration: italic">
                  {{ $t('nearby_view.app_store') }}</span
                >
              </div>
            </a>

            <a
              href="https://play.google.com/store/apps/details?id=org.partymap.com"
              target="_blank"
              class="app-link"
              style="text-decoration: none !important"
              @click.stop
            >
              <div class="appstore-wrapper flex items-center q-py-sm q-px-md">
                <q-icon name="mdi-google-play" size="1.5rem" class="q-mr-sm" />
                <span style="text-decoration: italic">
                  {{ $t('nearby_view.play_store') }}
                </span>
              </div>
            </a>
          </div>
        </div>
      </div>
      <div
        class="map-container"
        :class="{
          'q-px-lg  ': $q.screen.gt.sm,
          'q-px-md ': $q.screen.lt.md,
          'q-px-sm q-mb-xs  ': $q.screen.lt.md && $q.screen.gt.xs,
        }"
      >
        <div class="map-container-inner card-shadow" v-if="$q.screen.gt.xs">
          <q-no-ssr>
            <MiniMap />
          </q-no-ssr>
          <div
            class="flex column mobile-location-header"
            style="width: 100%"
            :class="{
              'q-px-md text-h4 q-mb-sm': $q.screen.gt.sm,
              'q-px-md text-h5': $q.screen.lt.md,
              'q-px-sm q-mb-xs  ': $q.screen.lt.md && $q.screen.gt.xs,
            }"
          >
            <div
              style="margin-top: -8px"
              class="ellipsis"
              v-if="$q.screen.lt.sm"
            >
              <span class="metropolis bolder">
                {{ $t('nearby_view.near') }}
              </span>
            </div>
            <div
              class="flex no-wrap"
              :class="{
                'justify-start items-end ': $q.screen.gt.xs,
                'justify-start row ': $q.screen.lt.sm,
              }"
              style="width: 100%"
            >
              <div
                class="flex row no-wrap items-center"
                style="max-width: 100%"
                :class="{ ' grow reverse justify-between': $q.screen.lt.sm }"
              >
                <q-btn
                  flat
                  class=""
                  :class="{
                    'q-ml-md q-pa-sm': $q.screen.lt.sm,
                    'q-pa-md q-ml-md q-mr-xs ': $q.screen.gt.xs,
                  }"
                  @click.stop="() => getFineLocation()"
                  :style="
                    $q.screen.gt.xs
                      ? 'margin-left: -8px; border-radius: 100px!important;'
                      : 'margin-left: 0px; border-radius: 100px!important;'
                  "
                  :loading="userLocationLoading"
                >
                  <template v-slot:default>
                    <div v-if="!userLocationLoading" class="flex">
                      <q-icon
                        name="mdi-crosshairs-gps"
                        class=""
                        size="sm"
                        v-if="fineLocation && !currentLocationFromSearch"
                      />
                      <q-icon size="sm" name="mdi-crosshairs" class="" v-else />
                    </div>
                    <div v-else style="position: relative" class="flex">
                      <q-icon
                        size="sm"
                        style="z-index: 1"
                        name="mdi-crosshairs"
                      />
                      <q-icon
                        size="sm"
                        style="z-index: 2; left: 0px"
                        class="animated infinite flash slowest absolute"
                        name="mdi-crosshairs-gps"
                      />
                    </div>
                    <q-tooltip
                      style="font-size: 1em !important"
                      :content-class="
                        $q.dark.isActive
                          ? 'bg-black text-white'
                          : 'bg-white text-black'
                      "
                      :offset="[10, 10]"
                    >
                      <span v-if="!fineLocation">
                        {{ $t('nearby_view.improve_location') }}
                      </span>
                      <span v-else>
                        {{ $t('nearby_view.improve_location') }}
                      </span>
                    </q-tooltip>
                  </template>
                </q-btn>
                <div class="ellipsis text-h5 q-mr-sm" v-if="$q.screen.gt.sm">
                  <span class="metropolis bolder">
                    {{ $t('nearby_view.upcoming_in') }}
                  </span>
                </div>
                <NearbyCountrySelect />
              </div>
            </div>
          </div>

          <div
            v-if="$q.screen.gt.xs"
            class="nav-button-container flex row no-wrap q-px-md t1 q-mt-md"
            :class="{
              'q-mb-sm': $q.screen.lt.sm,
              'q-mb-sm text-large inter bold q-px-lg ': $q.screen.gt.sm,
            }"
          >
            <q-btn
              flat
              no-caps
              @click.stop="showAddEventDialog()"
              class="nav-button flex items-center justify-center q-mr-sm q-px-md q-py-xs"
            >
              <span v-if="$q.screen.lt.sm">Submit</span
              ><span v-else>Add an event</span>
              <q-icon
                name="mdi-plus"
                size="1.2rem"
                class="q-ml-md"
                :class="{ 'q-ml-md': $q.screen.gt.sm }"
              />
            </q-btn>

            <q-btn
              @click.stop="() => (sidebarPanel = 'explore')"
              flat
              no-caps
              class="nav-button q-px-md q-py-xs"
            >
              <div class="flex justify-center items-center grow">
                <span>Explore the map! </span>
                <q-icon
                  name="mdi-chevron-right"
                  size="1.3rem"
                  class="q-ml-md"
                />
              </div>
            </q-btn>
          </div>
        </div>
      </div>

      <div v-if="$q.screen.lt.sm">
        <div class="flex column" v-if="nearbyArtists?.length > 5">
          <div
            class="location-header q-py-md location-header-select sticky flex justify-between items-center"
            :class="$q.screen.gt.sm ? 'q-px-lg' : 'q-pl-md '"
          >
            <div>{{ $t('nearby_view.high_profile_artists') }}</div>
          </div>

          <ArtistsComponent
            :size="$q.screen.gt.sm ? 'lg' : $q.screen.sm ? 'lg' : 'md'"
            :artists="nearbyArtists"
            :hasNext="nearbyArtistsHasNext"
            :loadMore="loadNearbyArtists"
            :style="
              $q.screen.gt.sm
                ? 'margin-bottom: -16px; '
                : 'margin-bottom: -8px;'
            "
          />
        </div>
        <!-- Display global artists if there's not many local artists-->

        <div class="flex column" v-else-if="artistOptions?.length > 0">
          <div
            class="q-py-md location-header location-header-select sticky flex justify-between items-center"
            :class="$q.screen.gt.sm ? 'q-px-lg' : 'q-pl-md '"
          >
            <div>{{ $t('nearby_view.top_artists_worldwide') }}</div>
          </div>

          <ArtistsComponent
            :class="$q.screen.gt.sm ? '' : ''"
            :artists="artistOptions"
            :hasNext="artistOptionsHasNext"
            :loadMore="debouncedLoadArtistOptions"
            :size="$q.screen.gt.sm ? 'lg' : $q.screen.sm ? 'lg' : 'md'"
            :style="
              $q.screen.gt.sm
                ? 'margin-bottom: -16px; '
                : 'margin-bottom: -8px;'
            "
          />
        </div>
      </div>
      <div
        class="flex q-gutter-lg no-wrap q-mb-lg"
        :class="{
          row: $q.screen.gt.xs,
          column: $q.screen.lt.sm,
          'q-px-lg q-pt-lg': $q.screen.gt.xs,
          'q-pt-md': $q.screen.lt.sm,
        }"
      >
        <div
          class="col flex column artists-card card-shadow"
          v-if="$q.screen.gt.xs"
        >
          <div
            class="ellipsis"
            :class="{
              'q-px-lg q-pt-lg text-h6': $q.screen.gt.xs,
              'q-px-md text-large ': $q.screen.lt.sm,
            }"
          >
            <span
              class="metropolis bolder"
              style="cursor: pointer; text-transform: capitalize"
            >
              <span v-if="artistsMode === 'all'"
                >{{ $t('nearby_view.top_artists_worldwide') }}
              </span>
              <span v-else> {{ $t('nearby_view.top_artists_in_area') }}</span
              ><q-icon name="mdi-chevron-down" />
              <q-menu anchor="bottom right" self="top right">
                <q-list style="min-width: 100px" class="s">
                  <q-item clickable v-close-popup @click="artistsMode = 'all'">
                    <q-item-section>{{
                      $t('nearby_view.worldwide')
                    }}</q-item-section>
                  </q-item>
                  <q-item
                    clickable
                    v-close-popup
                    @click="artistsMode = 'nearby'"
                  >
                    <q-item-section>{{
                      $t('nearby_view.near_your_location')
                    }}</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </span>
          </div>
          <div
            class="flex grow"
            :class="{
              'q-mt-md': $q.screen.gt.xs,
              'q-mt-sm ': $q.screen.lt.sm,
            }"
          >
            <NearbyArtistsComponent
              v-if="artistsMode == 'nearby'"
              :artists="nearbyArtists"
              :per-page="10"
              :hasNext="nearbyArtistsHasNext"
              :loading="loadingEverything || nearbyArtistsLoading"
              :loadMore="debouncedLoadNearbyArtists"
            />
            <NearbyArtistsComponent
              v-else
              :artists="artistOptions"
              :per-page="10"
              :hasNext="artistOptionsHasNext"
              :loadMore="debouncedLoadArtistOptions"
              :loading="artistOptionsLoading || loadingEverything"
            />
          </div>
        </div>
        <div class="col artists-card card-shadow">
          <div
            class="ellipsis text-h5"
            :class="{
              'text-h5 q-px-lg q-pt-lg q-mb-md': $q.screen.gt.xs,
              'text-large q-px-md q-mb-sm': $q.screen.lt.sm,
            }"
          >
            <span
              class="metropolis bolder"
              style="cursor: pointer; text-transform: capitalize"
            >
              <span v-if="tagsMode === 'all'"
                >{{ $t('nearby_view.top_tags_worldwide') }}
              </span>
              <span v-else> {{ $t('nearby_view.top_tags_nearby') }}</span>
              <q-icon name="mdi-chevron-down" />
              <q-menu anchor="bottom right" self="top right">
                <q-list style="min-width: 100px">
                  <q-item clickable v-close-popup @click="tagsMode = 'all'">
                    <q-item-section>{{
                      $t('nearby_view.worldwide')
                    }}</q-item-section>
                  </q-item>
                  <q-item clickable v-close-popup @click="tagsMode = 'nearby'">
                    <q-item-section>{{
                      $t('nearby_view.near_your_location')
                    }}</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </span>
          </div>
          <div
            :style="{
              'position: relative; min-height: 300px': $q.screen.gt.xs,
            }"
          >
            <TagExplorer
              :key="tagsMode"
              :mode="tagsMode"
              v-if="!loadingEverything"
              :class="$q.screen.gt.sm ? 'q-px-lg q-mb-sm' : 'q-pl-md q'"
            />
            <InnerLoading v-if="loadingEverything" :solid="false" />
          </div>
        </div>
      </div>

      <transition appear enter-active-class="animated fadeIn slow">
        <div
          class="content"
          style="cursor: default; position: relative"
          v-if="!loadingEverything"
        >
          <div
            class="flex row justify-center items-center loading-wrapper"
            v-if="!userLocationLoading && loadingEverything"
          >
            <InnerLoading :solid="false" />
          </div>

          <div
            class="q-mt-xl q-pt-xl text-center metropolis bold text-large"
            :class="$q.screen.gt.sm ? 'q-pl-lg t1' : 'q-pl-md t1'"
            v-if="
              nearbyEventDates.length === 0 &&
              eventDates.length === 0 &&
              !loadingEverything
            "
          >
            {{ $t('nearby_view.waiting_for_location') }}...
          </div>

          <div
            v-else-if="userLocation"
            class="location-header sticky q-py-sm flex row items-center justify-between"
            :class="$q.screen.lt.md ? 'q-pl-md' : 'q-pl-lg q-mt-sm'"
          >
            <div class="flex items-center">
              <q-icon
                :name="fineLocation ? 'mdi-crosshairs-gps' : 'mdi-crosshairs'"
                class="q-mr-sm"
              />

              <div class="">
                {{ $t('nearby_view.upcoming_events_within') }}
              </div>
              <q-select
                emit-value
                dense
                map-options
                behavior="menu"
                class="q-mx-xs radius-select t1"
                v-model="queryRadius"
                :options="queryRadiusOptions"
              />
            </div>
            <!--
                      <EventDateViewOptions
                        style="margin-right: 16px"
                        :show-group-by-month="false"
                        v-if="$q.screen.gt.sm "
                      />
                      -->
          </div>

          <EventDateCardList
            :class="{ 'q-px-sm': $q.screen.lt.md }"
            v-if="nearbyEventDates && compactView"
            :groupByMonth="false"
            :eventDates="nearbyEventDates"
            :hasNext="nearbyEventDatesHasNext"
            :disableEndOfResultsMessage="true"
            :twoColumnsMd="$q.screen.gt.sm"
            :hideHeader="true"
          />
          <EventDatePosterList
            :class="{ 'q-px-sm': $q.screen.lt.md }"
            v-if="nearbyEventDates && !compactView"
            :groupByMonth="false"
            :eventDates="nearbyEventDates"
            :hasNext="nearbyEventDatesHasNext"
            :disableEndOfResultsMessage="true"
            :hideHeader="true"
          />

          <div
            v-if="nearbyEventDatesSuccess && nearbyEventDates.length === 0"
            class="t4"
            :class="{
              'q-pl-lg': $q.screen.gt.sm,
              'q-pl-md': $q.screen.lt.md,
            }"
          >
            {{ $t('nearby_view.no_events_in_area') }}
          </div>

          <div
            class="location-header sticky q-pl-sm flex row items-center justify-between"
            :class="$q.screen.gt.sm ? 'q-mt-sm' : ''"
            style="height: 56px"
            v-if="
              (userLocation && nearbyEventDates?.length > 0) ||
              eventDates?.length > 0
            "
          >
            <!--<div class="separator" /> -->

            <div class="flex" :class="$q.screen.gt.sm ? 'q-pl-md' : 'q-pl-sm'">
              <div class="ellipsis">
                {{ $t('nearby_view.all_upcoming_events') }}:
              </div>
            </div>
            <!--
                      <EventDateViewOptions
                        style="margin-right: 16px"
                        :show-group-by-month="false"
                        v-if="$q.screen.gt.sm"
                      />
                      -->
          </div>

          <div
            v-if="!eventDates || eventDates?.length === 0"
            style="position: relative; height: 200px; width: 100%"
          >
            <InnerLoading :solid="false" />
          </div>
          <EventDateCardList
            :class="{ 'q-px-sm': $q.screen.lt.md }"
            v-if="eventDates && compactView"
            :groupByMonth="false"
            :eventDates="eventDates"
            :hasNext="eventDatesHasNext"
            :twoColumnsMd="$q.screen.gt.xs"
            :hideHeader="true"
          />
          <EventDatePosterList
            v-if="eventDates && !compactView"
            :class="{ 'q-px-sm': $q.screen.lt.md }"
            :groupByMonth="false"
            :eventDates="eventDates"
            :hasNext="eventDatesHasNext && !nearbyEventDatesHasNext"
            :hideHeader="true"
          />

          <div
            class="flex row justify-center q-my-md"
            style="opacity: 0; margin-top: -16px"
          >
            <a
              v-for="i in eventDatesPageNumbers"
              :key="i"
              class="link-hover q-mr-xs t3"
              @click="loadEventDatePage(i)"
              :class="i === eventDatesPage ? 'text-primary' : ''"
            >
              [{{ i }}]
            </a>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  onMounted,
  onUnmounted,
  watch,
  onDeactivated,
  onBeforeMount,
  defineAsyncComponent,
  toRefs,
} from 'vue';
import { event, useQuasar } from 'quasar';
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import _ from 'lodash';
import ArtistsComponent from 'components/SideBar/ArtistsComponent.vue';

import NearbyArtistsComponent from './NearbyArtistsComponent.vue';
import NearbyCountrySelect from 'src/components/SideBar/NearbyView/NearbyCountrySelect.vue';
import EventDateCardList from 'src/components/EventDateCardList.vue';
import EventDatePosterList from 'src/components/EventDatePosterList.vue';
import InnerLoading from 'src/components/InnerLoading.vue';
import TagExplorer from 'src/components/TagExplorer.vue';
import BrowsePageTabs from './BrowsePageTabs.vue';

const MiniMap = defineAsyncComponent(() => import('./MiniMap.vue'));

const props = withDefaults(
  defineProps<{
    scrollPercentage?: number;
  }>(),
  {
    scrollPercentage: 0,
  },
);
const { scrollPercentage } = toRefs(props);

// Stores
import { useQueryStore } from 'src/stores/query';
import { useMainStore } from 'src/stores/main';
import {
  MIN_NEARBY_ARTISTS,
  MIN_NEARBY_TAGS,
  useNearbyStore,
} from 'src/stores/nearby';
import { useAuthStore } from 'src/stores/auth';
import { useMapStore } from 'src/stores/map';
import { useI18n } from 'vue-i18n';

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const { t: $t } = useI18n();

// Stores instances
const mainStore = useMainStore();
const queryStore = useQueryStore();
const nearbyStore = useNearbyStore();
const authStore = useAuthStore();
const mapStore = useMapStore();

// State and actions from stores
const { currentUser } = storeToRefs(authStore);

const {
  enablePanelSwipeDown,
  sidebarPanel,
  menubarOpacity,
  userLocationLoading,
  userLocation,
  currentLocation,
  currentLocationCity,
  currentLocationFromSearch,
  fineLocation,
  compactView,
} = storeToRefs(mainStore);
const { getFineLocation } = mainStore;

const {
  controlTag,
  tagOptions,
  artistOptions,
  artistOptionsHasNext,
  artistOptionsLoading,
} = storeToRefs(queryStore);
const { loadArtistOptions } = queryStore;

const {
  queryRadius,
  eventDates,
  eventDatesPage,
  loadingEverything,
  nearbyTags,
  nearbyArtists,
  nearbyArtistsLoading,
  nearbyArtistsHasNext,
  nearbyEventDates,
  nearbyEventDatesHasNext,
  nearbyEventDatesSuccess,
  eventDatesHasNext,
  eventDatesPages,
} = storeToRefs(nearbyStore);
const {
  loadEverything,
  loadNearbyArtists,
  loadNearbyEventDates,
  loadEventDates,
} = nearbyStore;

const { map } = storeToRefs(mapStore);

// data
const artistsMode = ref('all');
const tagsMode = ref('all');
const slide = ref(0);
const showMessage = ref(false);
const scrollPosition = ref(0);
const queryRadiusOptions = [
  { label: '10km', value: 10000 },
  { label: '20km', value: 20000 },
  { label: '50km', value: 50000 },
  { label: '100km', value: 100000 },
  { label: '200km', value: 200000 },
  { label: '500km', value: 500000 },
  { label: '1000km', value: 1000000 },
  { label: '2000km', value: 2000000 },
  { label: '5000km', value: 5000000 },
  { label: '10,000km', value: 10000000 },
  { label: '20,000km', value: 20000000 },
];

const setTagArtistDisplayMode = () => {
  if (nearbyArtists.value?.length >= MIN_NEARBY_ARTISTS) {
    artistsMode.value = 'nearby';
  }
  if (nearbyTags.value?.length >= MIN_NEARBY_TAGS)
    [(tagsMode.value = 'nearby')];
};

onBeforeMount(() => {
  setTagArtistDisplayMode();
});

// methods
const debouncedLoadNearbyEventDates = _.debounce(loadNearbyEventDates, 150, {
  leading: true,
  trailing: false,
});
const debouncedLoadEventDates = _.debounce(loadEventDates, 150, {
  leading: true,
  trailing: false,
});
const debouncedLoadArtistOptions = _.debounce(loadArtistOptions, 300, {
  leading: true,
  trailing: false,
});
const debouncedLoadNearbyArtists = _.debounce(loadNearbyArtists, 300, {
  leading: true,
  trailing: false,
});

function showAddEventDialog() {
  $q.dialog({
    component: defineAsyncComponent(
      () => import('components/dialogs/AddEventDialog.vue'),
    ),
  }).onOk((data: any) => {
    if (!currentUser.value && data.host) {
      router.push({
        path: '/login',
        query: { from: route.path },
      });
    } else if (data.host) {
      router.push({
        name: 'AddEventHost',
      });
    } else {
      router.push({
        name: 'AddEventPublic',
      });
    }
  });
}

watch(scrollPercentage, (newv) => {
  if (newv === 1) {
    if (nearbyEventDatesHasNext.value && userLocation.value) {
      debouncedLoadNearbyEventDates();
    } else if (eventDatesHasNext.value) {
      debouncedLoadEventDates();
    }
  }
});

// watch
watch(currentLocation, (newval, oldval) => {
  if (currentLocationFromSearch.value) {
    if (newval && !oldval) {
      loadEverything();
      return;
    } else if (newval && oldval) {
      const locationHasSignficantlyChanged =
        Math.round(newval.lat) !== Math.round(oldval.lat) ||
        Math.round(newval.lng) !== Math.round(oldval.lng);
      if (locationHasSignficantlyChanged) {
        loadEverything();
      }
    }
  }
});

watch(loadingEverything, (newval, oldval) => {
  if (!newval && oldval) {
    // finished loading
    setTagArtistDisplayMode();
  }
});

watch(userLocation, (newval, oldval) => {
  if (newval && !oldval) {
    loadEverything();
    return;
  } else if (newval && oldval) {
    const locationHasSignficantlyChanged =
      Math.round(newval.lat) !== Math.round(oldval.lat) ||
      Math.round(newval.lng) !== Math.round(oldval.lng);
    if (locationHasSignficantlyChanged) {
      loadEverything();
    } else {
      console.log('not changed');
    }
  }
});
watch(queryRadius, (newval, oldval) => {
  if (oldval !== null && oldval != newval) {
    loadEverything();
  }
});

const eventDatesPageNumbers = computed(() => {
  const ans = [];
  for (let i = 1; i <= eventDatesPages.value; i++) {
    ans.push(i);
  }
  return ans;
});

onUnmounted(() => {
  menubarOpacity.value = 1;
});

onMounted(async () => {
  // otherwise will change on route change

  // TODO fix this mess for client
  if (userLocation.value) {
    mainStore.restoreUserLocation();
    if (!nearbyEventDates.value || nearbyEventDates.value.length === 0) {
      loadEverything();
    }
  } else {
    // setting location will trigger loadEverything()
    try {
      await mainStore.loadIpInfo();
    } catch {
      // people don't like this
      // because they've already explicitly said they don't want to give their location
      // so this creeps them out
      if (eventDates?.length === 0) loadEverything();
    }
  }
});
</script>

<style lang="scss" scoped>
.body--dark {
  .nearby-page {
    .artists-card {
      background: $bi-2;
    }
    .nav-button {
      background: $b-1;
      color: $t-1;
    }
    .location-header {
      background: black;
    }
    .message {
      //background: $bi-3;
      //border: 1px solid rgba(255, 255, 255, 0.05);
      transition: all 0.3s ease;
      &:hover {
        // background: $bi-4;
      }
      .appstore-wrapper {
        //background: $bi-3;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 9px;
        color: $ti-1;
        &:hover {
          background: $bi-2;
        }
      }
    }

    .tag-scroll-area {
      .tag {
        opacity: 1;
        transition: all 0.3s ease;
        background: black;
        border: 1px solid rgba(255, 255, 255, 0.4);
        &:not(.no-hover) {
          &:hover {
            opacity: 1;
            background: rgba(36, 36, 36, 1);
          }
        }
        &.selected {
          background: rgba(24, 24, 24, 1);
        }
      }
    }
  }
}
.body--light {
  .nearby-page {
    .card-shadow {
    }
    .artists-card {
      //background: $b-2;
      border: 1px solid rgba(0, 0, 0, 0.1);
    }
    .message {
      //box-shadow: rgba(100, 100, 111, 0.05) 0px 7px 29px 0px;
      //background: $b-1;
      // border: 1px solid rgba(0, 0, 0, 0.1);
      //background: $b-2;
      transition: all 0.3s ease;
      &:hover {
        // background: $b-3;
      }
      .appstore-wrapper {
        //background: $b-2;
        border: 1px solid rgba(0, 0, 0, 0.1);
        border-radius: 9px;
        color: $t-1 !important;
        text-decoration: none !important;
        &:hover {
          background: $b-2;
        }
      }
    }

    .location-header {
      background: white;
    }

    .tag-scroll-area {
      .tag {
        // opacity: 1;
        transition: all 0.3s ease;
        background: rgba(255, 255, 255, 0);
        border: 1px solid rgba(0, 0, 0, 0.15);
        //box-shadow: rgba(0, 0, 0, 0.1) 0px 1px 2px 0px;

        //box-shadow: rgba(0, 0, 0, 0.1) 0px 1px 4px 0px;
        &:not(.no-hover) {
          &:hover {
            background: rgba(0, 0, 0, 0.1);
          }
        }
      }
    }
  }
}
.animated.slowest {
  animation-duration: calc(var(--animate-duration) * 10);
}
.nearby-page {
  .artists-card {
    border-radius: 18px;
  }
  .scroll-stuff {
    max-width: 100vw;
    position: relative;

    .map-container {
      position: relative;
      .map-container-inner {
        border-radius: 18px;
        overflow: hidden;
        border: 1px solid $bi-2;
        height: 300px;
        width: 100%;
        position: relative;
        .nav-button-container {
          position: absolute;
          right: 0;
          bottom: 12px;
          z-index: 3;
          .nav-button {
            flex-basis: unset;
            flex-grow: 1;
            width: unset;
            border: 1px solid $bi-4;
          }
        }
        .mobile-location-header {
          position: absolute;
          bottom: 0;
          left: 0;
          z-index: 2;
          color: white !important;

          :deep(.q-field__native) {
            color: white !important;
            input {
              color: white !important;
            }
          }
        }
      }
    }
    .location-header {
      z-index: 500;
      width: 100%;
      font-weight: 800;
      font-size: 1rem !important;
      font-family: 'Metropolis';
      &:lang(ru) {
        font-family: 'InterDisplay';
      }
      font-size: 1rem;
      &.sticky {
        position: sticky;
        top: 0px;
      }
      &.location-header-select {
        :deep(.q-field) {
          .q-field__control::before {
            border-bottom: none;
          }
        }
      }

      // text-transform: lowercase;
    }
  }

  :deep(.q-scrollarea__thumb) {
    z-index: 1000;
  }

  .scroll-stuff {
    .loading-wrapper {
      pointer-events: none !important;
      position: absolute;
      height: calc(100vh - 128px); // account for desktop hiddenYposition
      width: 100%;
      justify-content: center;
      display: flex;
    }
    .message {
      border-radius: 18px;

      //border-radius: 9px;
      cursor: pointer;
      font-weight: 400;
    }
  }

  .mobile-hide-wrapper {
    position: sticky;
    top: 0px;
    right: 0px;
    z-index: 50;
  }
  .mobile-hide-icon {
    position: absolute;
    top: 0px;
    right: 0px;
    z-index: 100;
  }

  .header {
    width: 100%;
    //height: 56px;
    position: relative;
    //max-height: 72px;
    z-index: 5;
    //text-transform: lowercase;

    //box-shadow: 0px 0px 46px -6px rgb(230,230,230);
    .location-input {
      input {
        font-size: 18px;
        font-weight: 600;
        line-height: 1.8rem;
        letter-spacing: 0.0125em;
      }
    }
  }
  .q-field {
    .q-field__inner {
      .q-field__control {
        font-size: 16px;
        .q-field__append {
          padding-left: 0px !important;
        }
      }
    }
  }

  .user-event-scroll-area {
    mask-image: unset;
    height: 280px;
    :deep(.ed-poster) {
      max-width: 150px;
    }
  }
  .tag-scroll-area {
    width: 100%;
    .tag {
      opacity: 1;
      transition: all 0.3s ease;
      white-space: nowrap;
      cursor: pointer;
      border-radius: 18px;
      padding: 6px 12px;
      border-radius: 18px;

      &.selected {
        text-decoration: underline;
      }
    }
  }
  .radius-select {
    margin-left: 6px;
    font-size: 0.91rem !important;
    :deep(.q-field__inner) {
      font-weight: 700 !important;

      .q-field__control {
        font-size: unset !important;
        font-weight: 700 !important;
        //font-family: 'Metropolis';
        &:before {
          opacity: 0.68;
        }
        .q-field__append {
          padding-left: 0px !important;
        }
      }
    }
  }
  .ed-card-grid {
    display: grid;
    grid-gap: 1rem;
  }
}
@media only screen and (max-width: 1023px) {
  .map-container {
    .map-container-inner {
      max-height: 200px;
      margin-top: 8px;
    }
    .mobile-location-header {
    }
  }
  .artists-card {
    //display: none;
  }
}
@media only screen and (min-width: 600px) and (max-width: 1023px) {
  .nearby-page {
    .scroll-area {
      .scroll-stuff {
        padding-top: 0px;
        .location-header {
          font-weight: 700;
          font-size: unset;
        }
      }
    }
  }
}

@media (max-width: 599px) {
  .body--dark {
    .nearby-page {
      .location-header {
        background: black;
      }
    }
  }
  .body--light {
    .nearby-page {
      .location-header {
        background: white;
      }
    }
  }

  .nearby-page {
    .scroll-stuff {
      .artists-card {
        border: none;
        box-shadow: none;
        background: none;
      }
      .location-header {
        font-weight: 700;
        font-size: 0.9rem;
        &.sticky {
          position: sticky;
          top: 52px;
        }
      }
      .loading-wrapper {
        height: calc(100vh - 172px); // account for desktop hiddenYposition

        pointer-events: none;
        //margin-top: calc(var(--safe-area-inset-top));
      }
      .message {
        border-radius: 0px;
        border-left: none !important;
        border-right: none !important;
        border: none;
        box-shadow: none;
        background: none;
        // margin-bottom: -16px !important;
      }
    }

    .tag-scroll-area {
      height: 84px;
    }

    .header {
      margin-left: unset;
    }
  }
}
</style>
