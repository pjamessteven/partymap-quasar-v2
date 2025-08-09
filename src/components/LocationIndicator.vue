<template>
  <div
    class="flex no-wrap location-indicator"
    :class="{
      'justify-start row q-pl-sm q-pr-sm q-mt-sm q-mb-xs': $q.screen.lt.sm,
    }"
    style="width: 100%"
  >
    <div
      class="flex row no-wrap items-center justify-start"
      style="max-width: 100%"
      :class="{ ' grow ': $q.screen.lt.sm }"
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
              $q.dark.isActive ? 'bg-black text-white' : 'bg-white text-black'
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
</template>

<script setup>
import { useMainStore } from '../stores/main';
import NearbyCountrySelect from 'src/components/SideBar/NearbyView/NearbyCountrySelect.vue';
import { storeToRefs } from 'pinia';
const mainStore = useMainStore();

const {
  userLocationLoading,
  userLocation,
  currentLocation,
  currentLocationCity,
  currentLocationFromSearch,
  fineLocation,
} = storeToRefs(mainStore);
</script>

<style lang="scss" scoped>
.body--dark {
}

.body--light {
}

.location-indicator {
  z-index: 10;
  color: white !important;
  text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.5);
  :deep(.q-field__native) {
    color: white !important;
    text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.5);
    input {
      color: white !important;
      text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.5);
    }
  }
}
</style>
