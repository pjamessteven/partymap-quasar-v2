<template>
  <div class="featured-events">
    <div
      class="flex column justify-center q-mb-xl"
      :class="$q.screen.gt.sm ? 'q-pb-xl q-mt-md ' : 'q-mt-lg'"
    >
      <div class="flex column" v-if="ready">
        <!--
                <div class="q-mb-lg q-ml-lg">
                  <span class="text-h5 bolder inter">
                    {{ $t('browse_page.featured_events') }}
                  </span>
                  <p />
                  <span>Feature your event on PartyMap</span>
                </div>
-->
        <!--
        <q-intersection
          v-for="(tag, index) in Object.keys(taggedEvents)"
          :key="index"
          :style="$q.screen.gt.xs ? 'height: 400px' : 'height: 372px'"
        >
        -->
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

defineProps<{
  scrollPercentage?: number;
}>();

const { t } = useI18n();

const browseStore = useBrowseStore();
const { taggedEvents } = storeToRefs(browseStore);
const { loadEventDates } = browseStore;

const ready = ref(false);

const items = {
  nature: {
    title: t('browse_page.nature'),
    tagline: t('browse_page.nature_desc'),
    description: '',
  },
  burn: {
    title: t('browse_page.burn'),
    tagline: t('browse_page.burn_desc'),
    description: '',
  },
  beach: {
    title: t('browse_page.beach'),
    tagline: t('browse_page.beach_desc'),
    description: '',
  },
  psychedelic: {
    title: t('browse_page.psychedelic'),
    tagline: t('browse_page.psychedelic_desc'),
    description: '',
  },
  sustainability: {
    title: t('browse_page.sustainability'),
    tagline: t('browse_page.sustainability_desc'),
    description: '',
  },
  healing: {
    title: t('browse_page.healing'),
    tagline: t('browse_page.healing_desc'),
    description: '',
    tag: '',
  },
};

onMounted(async () => {
  for (const tag of Object.keys(items)) {
    if (!Object.keys(taggedEvents.value).includes(tag)) {
      try {
        await loadEventDates(tag);
        ready.value = true;
      } catch (e) {
        console.log(e);
      }
    }
  }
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
