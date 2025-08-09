<template>
  <div class="featured-events">
    <div
      class="flex column justify-center q-mb-xl"
      :class="$q.screen.gt.sm ? 'q-pb-xl q-mt-md ' : 'q-mt-lg'"
    >
      <div class="featured-container q-mb-xl">
        <q-carousel
          v-model="slide"
          transition-prev="jump-down"
          transition-next="jump-up"
          swipeable
          animated
          nav
          :control-color="$q.dark.isActive ? 'white' : 'black'"
          infinite
          :autoplay="true"
          navigation-position="right"
          navigation
          height="300px"
        >
          <q-carousel-slide
            :name="index"
            style="padding: 0px"
            class="column no-wrap flex-center"
            v-for="(event, index) in featuredEvents"
            :key="index"
          >
            <div class="fed-wrapper flex grow">
              <FeaturedEventDateCard
                :event="event.next_date"
                :short-date="true"
              />
            </div>
          </q-carousel-slide>
        </q-carousel>
      </div>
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

<script>
import common from 'assets/common';
import { mapActions, mapState } from 'pinia';
import { useBrowseStore } from 'src/stores/browse';
import BrowseTaggedEvents from './BrowseTaggedEvents.vue';
import InnerLoading from 'src/components/InnerLoading.vue';
import FeaturedEventDateCard from 'src/components/FeaturedEventDateCard.vue';
import { useNearbyStore } from 'src/stores/nearby';

export default {
  name: 'FeaturedEvents',
  components: {
    BrowseTaggedEvents,
    InnerLoading,
    FeaturedEventDateCard,
  },
  props: {
    props: ['scrollPercentage'], // needs to be defined as BrowsePage router-view will parse to all children, and if not handled will cause performance issues
  },
  data() {
    return {
      ready: false,
      slide: 0,
      items: {
        nature: {
          title: this.$t('browse_page.nature'),
          tagline: this.$t('browse_page.nature_desc'),
          description: '',
        },
        burn: {
          title: this.$t('browse_page.burn'),
          tagline: this.$t('browse_page.burn_desc'),
          description: '',
        },
        beach: {
          title: this.$t('browse_page.beach'),
          tagline: this.$t('browse_page.beach_desc'),
          description: '',
        },
        psychedelic: {
          title: this.$t('browse_page.psychedelic'),
          tagline: this.$t('browse_page.psychedelic_desc'),
          description: '',
        },
        sustainability: {
          title: this.$t('browse_page.sustainability'),
          tagline: this.$t('browse_page.sustainability_desc'),
          description: '',
        },
        healing: {
          title: this.$t('browse_page.healing'),
          tagline: this.$t('browse_page.healing_desc'),
          description: '',
          tag: '',
        },
      },
    };
  },
  activated() {},
  async mounted() {
    for (const tag of Object.keys(this.items)) {
      if (Object.keys(this.taggedEvents).indexOf(tag) == -1) {
        try {
          await this.loadEventDates(tag);
          this.ready = true;
        } catch (e) {
          console.log(e);
        }
      }
    }
    this.ready = true;
  },
  methods: { ...mapActions(useBrowseStore, ['loadEventDates']) },
  watch: {},
  computed: {
    ...mapState(useBrowseStore, ['taggedEvents']),
    ...mapState(useNearbyStore, ['featuredEvents']),
  },
  created() {},
};
</script>

<style lang="scss" scoped>
.body--dark {
}

.body--light {
}

.featured-container {
  margin-right: -40px;
  margin-left: -40px;
  border-radius: 18px;
  :deep(.q-carousel) {
    background: transparent !important;
  }
  :deep(.q-panel-parent) {
    overflow: visible;
  }
  :deep(.q-carousel__navigation-inner) {
    margin-top: -7px;
    .q-carousel__navigation-icon--inactive {
      opacity: 0.2;
    }
    .q-btn .q-icon {
      font-size: 1em;
    }
  }
  .fed-wrapper {
    padding: 0 64px;
    width: 100%;
  }
}

@media only screen and (max-width: 1023px) {
  .featured-container {
    display: none;
    margin-right: 0px;
    margin-left: 0px;
    border-radius: 18px;
    width: 100%;
  }
}
@media only screen and (min-width: 600px) {
}
@media only screen and (max-width: 599px) {
}
</style>
