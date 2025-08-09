<template>
  <TypographyTabs
    :model-value="tab"
    @update:model-value="tab = $event"
    class="typography-tabs"
    :class="{
      sticky: $route.name === 'CountryRegionList',
      'q-mt-md q-mx-lg ': $q.screen.gt.sm,
    }"
  >
    <q-route-tab
      exact
      name="featured"
      :to="{
        name: 'BrowseHome',
      }"
      :label="
        $q.screen.gt.sm
          ? $t('browse_page.upcoming_near_you')
          : $t('browse_page.nearby')
      "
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
</template>

<script setup>
import { ref } from 'vue';
import TypographyTabs from 'src/components/TypographyTabs.vue';

const tab = ref(null);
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
.typography-tabs {
  position: sticky;
  top: 0px;
  width: 100%;
}
@media only screen and (min-width: 1024px) {
  .typography-tabs {
    //padding: 0 96px;
    :deep(.q-tabs__content) {
      justify-content: flex-start !important;

      //                justify-content: flex-start !important;
    }
    .q-tab {
      padding: 0 16px;
      //  flex-grow: 1;
    }
  }
}

@media only screen and (max-width: 1023px) {
  .typography-tabs {
    width: 100%;
    //padding: 0 96px;
    :deep(.q-tabs__content) {
      padding-left: 0px;

      justify-content: flex-start !important;
    }
    .q-tab {
      padding: 8px 16px;
      //  flex-grow: 1;
    }
  }
}
</style>
