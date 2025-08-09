<template>
  <div class="browse-page">
    <div class="region-list" v-if="$q.screen.gt.md">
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
          :class="$q.screen.gt.sm ? 'q-pb-x ' : ''"
        >
          <BrowsePageTabs v-if="$q.screen.lt.lg" class="q-mt-" />

          <router-view v-slot="{ Component }">
            <component
              :is="Component"
              :scrollPercentage="scrollPercentage"
              :resetScrollPosition="resetScrollPosition"
            />
          </router-view>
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
import { useBrowseStore } from 'src/stores/browse';
import BrowsePageTabs from './BrowsePageTabs.vue';
defineProps({
  username: {
    default: null,
  },
});

const $q = useQuasar();

const scrollPercent = ref(0);

defineOptions({
  preFetch: async ({ store, currentRoute }) => {
    if (process.env.SERVER) {
      const countryCode = currentRoute.params.country;
      const region = currentRoute.params.region;
      const browseStore = useBrowseStore(store);
      await browseStore.loadCountries();
      if (countryCode) {
        await browseStore.loadCountryRegions(countryCode);
      }
    }
    return;
  },
});
</script>

<style lang="scss" scoped>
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
}

@media only screen and (min-width: 1440px) {
  .solid-page {
    :deep(.solid-page-content) {
      padding: 0px !important;
      margin-left: 250px;
    }
  }
}

@media only screen and (max-width: 599px) {
  .solid-page {
    padding-top: 0px !important;
  }
  .browse-page {
    .typography-tabs {
      width: 100%;
      z-index: 1000;

      position: sticky; /* Initially, the header is positioned relative */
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
