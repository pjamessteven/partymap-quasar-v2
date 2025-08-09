<template>
  <div class="featured-events">
    <div
      class="flex column justify-center q-mb-xl"
      :class="$q.screen.gt.sm ? 'q-pb-xl q-mt-md ' : ''"
    >
      <div class="flex column" v-if="ready || true">
        <BrowseNearby :scrollPercentage="scrollPercentage" />
        <!--
        <BrowseTaggedEvents
          v-for="(tag, index) in Object.keys(taggedEvents)"
          :key="index"
          :title="items[tag].title"
          :tagline="items[tag].tagline"
          :description="items[tag].description"
          :eventDates="taggedEvents?.[tag]?.eventDates"
          :hasNext="taggedEvents?.[tag]?.eventDatesHasNext"
          :tag="tag"
        />
        -->
      </div>
      <InnerLoading :solid="false" v-else />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import { useBrowseStore } from 'src/stores/browse';
import BrowseTaggedEvents from './BrowseTaggedEvents.vue';
import InnerLoading from 'src/components/InnerLoading.vue';
import { items } from 'src/stores/browse';
import BrowseNearby from './BrowseNearby.vue';
import { useMainStore } from 'src/stores/main';
import { useNearbyStore } from 'src/stores/nearby';
defineProps<{
  scrollPercentage?: number;
}>();

const { t } = useI18n();

const browseStore = useBrowseStore();
const { taggedEvents } = storeToRefs(browseStore);
const { loadEventDates } = browseStore;

const ready = ref(false);

defineOptions({
  preFetch: async ({ store, currentRoute, ssrContext }) => {
    if (process.env.SERVER) {
      // fetch rough user location
      const req = ssrContext.req;
      const clientIp =
        req.headers['x-forwarded-for']?.split(',')[0] ||
        req.socket?.remoteAddress ||
        req.connection.remoteAddress;
      const mainStore = useMainStore(store);
      const nearbyStore = useNearbyStore(store);
      await mainStore.loadIpInfo(clientIp);
      await nearbyStore.loadEverything();
      // return browseStore.loadEventDates();
    }
    return;
  },
});

onMounted(async () => {
  // if (Object.keys(taggedEvents.value).length === 0) await loadEventDates();

  ready.value = true;
});
</script>

<style lang="scss" scoped>
.body--dark {
}

.body--light {
}

@media only screen and (min-width: 600px) {
}
@media only screen and (max-width: 599px) {
}
</style>
