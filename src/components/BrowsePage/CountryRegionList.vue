<template>
  <q-list v-if="countries.length > 0">
    <q-item
      exact
      clickable
      :to="{
        name: 'BrowseHome',
      }"
      active-class="item-active"
      exact-active-class="item-active"
    >
      <q-item-section avatar>
        <!--
        <q-avatar font-size="24pt" left>✨</q-avatar>
        -->
        <q-avatar font-size="20pt" left
          ><q-icon name="mdi-star-outline"
        /></q-avatar>
      </q-item-section>
      <q-item-section>
        <q-item-label class="inter bold text-large">
          {{ $t('browse_page.featured_events') }}
        </q-item-label>
      </q-item-section>
    </q-item>
    <q-item
      exact
      clickable
      active-class="item-active"
      exact-active-class="item-active"
    >
      <q-item-section avatar>
        <q-avatar font-size="18pt" left
          ><q-icon name="mdi-crosshairs-gps"
        /></q-avatar>
      </q-item-section>
      <q-item-section>
        <q-item-label class="inter bold text-large">
          {{ $t('browse_page.nearby') }}
        </q-item-label>
      </q-item-section>
    </q-item>
    <q-item
      exact
      :to="{
        name: 'FeaturedEvents',
      }"
      clickable
      active-class="item-active"
      exact-active-class="item-active"
    >
      <q-item-section avatar>
        <q-avatar font-size="18pt" left><q-icon name="mdi-pound" /></q-avatar>
      </q-item-section>
      <q-item-section>
        <q-item-label class="inter bold text-large">
          {{ $t('browse_page.top_tags') }}
        </q-item-label>
      </q-item-section>
    </q-item>
    <div class="separator q-my-sm" />
    <q-item
      clickable
      :to="{
        name: 'BrowseEventDateList',
        params: {
          country: 'all',
        },
      }"
      active-class="item-active"
      exact-active-class="item-active"
    >
      <q-item-section avatar>
        <q-avatar font-size="24pt" left>🌎 </q-avatar>
      </q-item-section>
      <q-item-section>
        <q-item-label class="inter bold text-large">
          {{ $t('browse_page.all_events') }}
        </q-item-label>

        <q-item-label caption
          >{{ countries?.[0]?.event_count }}&nbsp;{{
            $t('browse_page.upcoming_events')
          }}
        </q-item-label>
      </q-item-section>
    </q-item>
    <q-expansion-item
      active-class="item-active"
      :to="{
        name: 'BrowseEventDateList',
        params: {
          country: country.short_name,
        },
      }"
      :ref="(el) => (countryRefs[country.short_name] = el)"
      expand-icon-toggle
      v-for="(country, index) in countries.slice(1)"
      :key="index"
      :model-value="expanded === country.short_name"
      @update:model-value="clickExpansionItem(country)"
      :content-inset-level="1"
    >
      <template v-slot:header>
        <q-item-section avatar>
          <q-avatar left text-color="white" font-size="28pt">
            {{
              countryCodes.find((x) => x.code == country.short_name)?.emoji_flag
            }}
          </q-avatar>
        </q-item-section>
        <q-item-section>
          <q-item-label
            class="inter bold"
            v-if="country.short_name !== 'ALL_COUNTRIES'"
            >{{ $t('countries.' + country.short_name) }}</q-item-label
          >
          <q-item-label v-else class="inter bold">
            {{ $t('browse_page.all_countries') }}
          </q-item-label>

          <q-item-label caption
            >{{ country.event_count }}&nbsp;{{
              $t('browse_page.upcoming_events')
            }}
          </q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-spinner v-if="country.loading" color="primary" size="1.5em" />
        </q-item-section>
      </template>
      <q-list>
        <q-item
          exact
          clickable
          :to="{
            name: 'BrowseEventDateList',
            params: {
              country: country.short_name,
            },
          }"
          active-class="item-active"
        >
          <q-item-section>
            <q-item-label class="inter bold">
              {{ $t('browse_page.all_regions') }}
            </q-item-label>

            <q-item-label caption
              >{{ country.regions?.[0]?.event_count }}&nbsp;{{
                $t('browse_page.upcoming_events')
              }}
            </q-item-label>
          </q-item-section>
        </q-item>
        <q-item
          v-for="(region, index) in country.regions?.slice(1)"
          :key="index"
          :ref="(el) => (regionRefs[region.long_name] = el)"
          clickable
          :to="{
            name: 'BrowseEventDateList',
            params: {
              country: country.short_name,
              region: region.long_name,
            },
          }"
          active-class="item-active"
        >
          <q-item-section>
            <q-item-label class="inter bold">{{
              region.long_name
            }}</q-item-label>

            <q-item-label caption
              >{{ region.event_count }}&nbsp;{{
                $t('browse_page.upcoming_events')
              }}
            </q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-expansion-item>
  </q-list>
  <InnerLoading v-else-if="$q.screen.lt.md" />
</template>

<script setup>
import { ref, onMounted, nextTick, onBeforeUpdate } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useBrowseStore } from 'src/stores/browse';
import InnerLoading from 'src/components/InnerLoading.vue';
import countryCodes from 'src/assets/country-code-emoji';

defineProps(['scrollPercentage']);

const route = useRoute();
const browseStore = useBrowseStore();
const { countries } = storeToRefs(browseStore);
const { loadCountries, loadCountryRegions } = browseStore;

const expanded = ref(null);
const countryRefs = ref({});
const regionRefs = ref({});

onBeforeUpdate(() => {
  countryRefs.value = {};
  regionRefs.value = {};
});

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

onMounted(async () => {
  if (countries.value.length == 0) await loadCountries();
  const countryCode = route.params.country;
  const region = route.params.region;
  if (countryCode) {
    if (!countries.value.find((x) => x.short_name === countryCode).regions)
      await loadCountryRegions(countryCode);
    nextTick(() => {
      expanded.value = countryCode;

      if (region) {
        setTimeout(() => {
          const regionElement = regionRefs.value[region];
          regionElement?.$el.scrollIntoView({
            behavior: 'smooth',
            block: 'start', // 'start', 'center', 'end', or 'nearest'
          });
        }, 500);
      } else {
        let element = countryRefs.value[countryCode];
        element?.$el.scrollIntoView({
          behavior: 'smooth',
          block: 'start', // 'start', 'center', 'end', or 'nearest'
        });
      }
    });
  }
});

async function clickExpansionItem(country) {
  if (!country.regions) {
    await loadCountryRegions(country.short_name);
  }
  if (expanded.value === country.short_name) {
    expanded.value = null;
  } else {
    expanded.value = country.short_name;
  }
}
</script>

<style lang="scss" scoped>
.body--dark {
  .q-expansion-item {
    :deep(.q-expansion-item__container) {
      .item-active {
        background: $bi-3 !important;
      }
    }
  }
  .item-active {
    background: $bi-3 !important;
  }
}

.body--light {
  .q-expansion-item {
    :deep(.q-expansion-item__container) {
      .item-active {
        background: $b-2 !important;
      }
    }
  }
  .item-active {
    background: $b-2 !important;
  }
}

.q-item {
  border-top-right-radius: 40px;
  border-bottom-right-radius: 40px;
  opacity: 1;
  &.item-active {
    opacity: 1;
  }
}

.q-expansion-item {
  :deep(.q-item) {
    border-top-right-radius: 40px;
    border-bottom-right-radius: 40px;
    opacity: 1;
    &.item-active {
      opacity: 1;
    }
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media only screen and (max-width: 599px) {
}
</style>
