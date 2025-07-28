<template>
  <div class="browse-page">
    <div class="region-list" v-if="$q.screen.gt.sm">
      <CustomQScroll
        style="width: 100%; height: 100%"
        :thumb-style="
          $q.screen.gt.xs
            ? {
                bottom: '0px',
                height: '8px',
                marginLeft: '16px',
                borderRadius: '0px',
              }
            : {}
        "
      >
        <CountryRegionList />
      </CustomQScroll>
    </div>
    <SolidPage @scrollPercentage="scrollPercent = $event">
      <template v-slot="{ scrollPercentage, resetScrollPosition }">
        <div
          class="flex column justify-center q-mb-xl"
          :class="$q.screen.gt.sm ? 'q-pb-xl ' : ''"
        >
          <TypographyTabs
            :key="stickyTabs"
            v-show="$q.screen.lt.md"
            :model-value="tab"
            @update:model-value="tab = $event"
            class="typography-tabs"
            :class="{
              sticky: $route.name === 'CountryRegionList',
            }"
          >
            <q-route-tab
              exact
              name="featured"
              :to="{
                name: 'FeaturedEvents',
              }"
              :label="$t('browse_page.featured_events')"
            >
            </q-route-tab>
            <q-route-tab
              name="all"
              exact
              :to="{
                name: 'BrowseEventDateList',
                params: {
                  country: 'all',
                },
              }"
              :label="$t('browse_page.all_events')"
            >
            </q-route-tab>
            <q-route-tab
              name="countrylist"
              :to="{
                name: 'CountryRegionList',
              }"
              :label="$t('browse_page.by_country')"
            >
            </q-route-tab>
          </TypographyTabs>
          <router-view v-slot="{ Component }">
            <keep-alive :max="1">
              <component
                :is="Component"
                :scrollPercentage="scrollPercentage"
                :resetScrollPosition="resetScrollPosition"
              /> </keep-alive
          ></router-view>
        </div>
      </template>
    </SolidPage>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import SolidPage from 'src/components/dialogs/SolidPage.vue';
import CountryRegionList from './CountryRegionList.vue';
import CustomQScroll from '../CustomQScroll.vue';
import TypographyTabs from '../TypographyTabs.vue';

defineProps({
  username: {
    default: null,
  },
});

const $q = useQuasar();

const tab = ref(null);
const scrollPercent = ref(0);
const stickyTabs = ref(false);
</script>

<style lang="scss" scoped>
.body--dark {
  .typography-tabs {
    background: black;
  }
}

.body--light {
  .typography-tabs {
    background: white;
  }
}

.browse-page {
  .region-list {
    position: absolute;
    left: 0px;
    padding-top: 72px;
    height: 100%;
    width: 300px;
    z-index: 4001;
  }
  .controls-component {
    position: sticky;
    top: 16px;
  }
}
@media only screen and (min-width: 1023px) {
  .solid-page {
    :deep(.solid-page-content) {
      padding: 0px !important;
      margin-left: 250px;
    }
  }
}
@media only screen and (max-width: 1023px) {
  .browse-page {
    .typography-tabs {
      width: 100%;
      //padding: 0 96px;
      :deep(.q-tabs__content) {
        padding-left: 24px;
        justify-content: flex-start !important;
      }
      .q-tab {
        padding: 0 24px;
        //  flex-grow: 1;
      }
    }
  }
}
@media only screen and (max-width: 599px) {
  .solid-page {
    padding-top: 64px !important;
  }
  .browse-page {
    .typography-tabs {
      width: 100%;
      z-index: 1000;

      position: relative; /* Initially, the header is positioned relative */
      :deep(.q-tabs__content) {
        padding: 0 0px;
      }
      &.sticky {
        position: sticky;
        top: 0px;
        left: 0;
      }
    }
    :deep(.q-tab-panels) {
      width: 100%;
      .q-tab-panel {
        padding: 0px !important;
      }
    }
  }
}
</style>
