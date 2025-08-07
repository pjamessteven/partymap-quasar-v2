<template>
  <TypographyTabs
    v-show="$q.screen.lt.lg"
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

<script>
import TypographyTabs from 'src/components/TypographyTabs.vue';

export default {
  props: {},
  data() {
    return { tab: null };
  },
  methods: {},
  computed: {},
};
</script>

<style lang="scss" scoped>
.body--dark {
}

.body--light {
}
</style>
