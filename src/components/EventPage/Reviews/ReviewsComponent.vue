<template>
  <div class="reviews-component flex column">
    <div class="metropolis bolder text-h6 t1 q-pr-md q-mb event-page-header">
      {{ $t('event_activity.message_board') }}:
    </div>

    <div class="new-review q-mt-sm">
      <div class="flex column grow">
        <div class="flex row items-end q-pl-md">
          <q-input
            :disable="!currentUser"
            borderless
            :label="$t('event_activity.share_your_experience')"
            rounded
            autogrow
            class="grow"
            v-model="review.text"
          ></q-input>
        </div>
        <q-separator />

        <MultipleMediaSelector
          v-show="review.media_items?.length > 0"
          class="media-select q-mt- q-pl-md"
          ref="mediaSelector"
          :showUploadButton="false"
          :showSelectButton="false"
          @filesSelected="review.media_items = $event"
        />
        <div class="t2 q-mt-md q-pa-md" v-show="review.media_items.length > 0">
          {{ $t('reviews.consent_msg') }}
        </div>
        <q-separator v-if="review.media_items?.length > 0" />
        <div class="flex column" v-if="currentUser">
          <div class="flex column items-start">
            <div
              class="flex row justify-between items-start grow wrap"
              :class="{
                'justify-between': $q.screen.gt.xs,
                'justify-end': $q.screen.lt.sm,
              }"
              style="width: 100%"
            >
              <div class="flex q-pl-md">
                <q-select
                  class="q-mt-sm q-mr-sm o-070"
                  option-label="label"
                  style="max-width: 100%; min-width: 108px"
                  borderless
                  menu-anchor="top left"
                  menu-self="bottom left"
                  v-model="selectedDate"
                  emit-value
                  map-options
                  dense
                  :options="pastEventDates"
                  :label="$t('event_activity.select_date')"
                >
                  <template v-slot:append>
                    <q-icon
                      name="mdi-calendar-outline"
                      size="sm"
                      class="q-py-md"
                    />
                  </template>
                </q-select>
                <q-separator vertical />
                <q-btn
                  class="q-my-sm q-ml-sm t3"
                  flat
                  :icon-right="
                    $q.screen.gt.xs ? 'mdi-camera-plus-outline' : undefined
                  "
                  :icon="
                    $q.screen.lt.sm ? 'mdi-camera-plus-outline' : undefined
                  "
                  style="font-weight: 400"
                  :label="$q.screen.gt.xs && $t('event_activity.attach_photos')"
                  no-caps
                  @click="$refs.mediaSelector.openSelectDialog()"
                />
              </div>
              <div class="justify-end flex grow items-center q-pa-sm">
                <q-btn
                  class=""
                  color="primary"
                  no-caps
                  :disabled="loading"
                  @click="handleSubmitReview"
                >
                  {{ $t('event_activity.create_post') }}
                </q-btn>
              </div>
            </div>
          </div>
        </div>
        <q-btn
          class="q-mt-md q-mr-md q-ma-md"
          v-if="!currentUser"
          no-caps
          color="primary"
          @click="
            $router.push({
              path: '/login',
              query: { from: $route.path },
            })
          "
        >
          {{ $t('reviews.login_msg') }}
        </q-btn>
        <transition
          appear
          enter-active-class="animated fadeIn"
          leave-active-class="animated fadeOut"
        >
          <InnerLoading v-if="loading" class="loading" />
        </transition>
      </div>

      <InnerLoading v-if="loading" />
    </div>

    <div
      class="no-reviews text-large t4 inter q-mb-sm q-mt-xl flex grow justify-center items-center"
      v-if="event?.event_reviews?.length === 0"
    >
      <div style="width: 260px; text-align: center">
        {{ $t('reviews.no_reviews') }}
      </div>
    </div>
    {{ reviews }}

    <div v-if="event?.event_reviews?.length > 0" class="q-mt-md">
      <div class="t2 q-mt-md metropolis bolder text-large text-uppercase">
        {{ $t('event_activity.recent_activity') }}
      </div>
      <ReviewComponent
        v-for="(review, index) in event.event_reviews"
        :key="index"
        :review="review"
      />
    </div>
  </div>
</template>

<script>
import MultipleMediaSelector from 'components/MultipleMediaSelector.vue';
import InnerLoading from 'src/components/InnerLoading.vue';
import ReviewComponent from './ReviewComponent.vue';
import { mapState, mapActions } from 'pinia';
import { useEventStore } from 'src/stores/event';
import { useAuthStore } from 'src/stores/auth';
import common from 'src/assets/common';
import { default as dayjs } from 'dayjs';
import { loadReviewsRequest } from 'src/api';

export default {
  components: { MultipleMediaSelector, InnerLoading, ReviewComponent },
  props: {
    showing: { type: Boolean, default: false },
  },
  data() {
    return {
      selectedDate: null,
      reviews: [],
      dialog: null,
      review: { media_items: [], text: '', event_date_id: null },
      loading: false,
      tab: 'review',
    };
  },
  watch: {},
  computed: {
    ...mapState(useAuthStore, ['currentUser', 'currentUserIsStaff']),
    ...mapState(useEventStore, ['event', 'selectedEventDate']),
    pastEventDates() {
      if (this.event.event_dates) {
        return [
          { id: null, label: 'Date not listed' },
          ...this.event?.event_dates
            .filter((x) => dayjs(x.start_naive) < dayjs())
            .map((x) => ({ id: x.id, label: this.getEdLabel(x) })),
        ];
      } else return [];
    },
  },
  methods: {
    async loadReviews() {
      this.reviews = await loadReviewsRequest(this.event.id);
    },
    getEdLabel(ed) {
      if (this.event.rrule?.recurring_type === 1) {
        // weekly recurring event, return full date
        this.localDay(ed.start_naive, ed.tz) +
          ' ' +
          this.localDate(ed.start_naive, ed.tz);
      } else if (this.event.rrule?.recurring_type === 2) {
        // monthly
        // return month year
        return dayjs(ed.start_naive).format('MM YYYY');
      } else if (this.event.rrule?.recurring_type === 3) {
        // yearly
        // return year
        return dayjs(ed.start_naive).format('YYYY');
      }
    },
    ...mapActions(useEventStore, ['addReview']),
    async handleSubmitReview() {
      this.loading = true;

      try {
        await this.addReview({
          ...this.review,
          event_date_id: this.selectedDate?.id || undefined,
          parent_id: this.parent_id || undefined,
        });
        this.review = {
          media_items: [],
          text: '',
          event_date_id: null,
        };
      } finally {
        this.loading = false;
      }
    },
  },
  mounted() {
    this.loadReviews();
  },
  created() {
    this.timeAgo = common.timeAgo;
  },
};
</script>

<style lang="scss" scoped>
.body--dark {
  .new-review {
    background: $bi-2;
    border: 1px solid (rgba(255, 255, 255, 0.1));
    .panel {
      background: $bi-1;
      //border: 1px solid (rgba(0, 0, 0, 0.1));
    }
  }
}
.body--light {
  .new-review {
    // background: $b-2;
    border: 1px solid (rgba(0, 0, 0, 0.1));
    // box-shadow: rgba(0, 0, 0, 0.2) 0px 1px 2px 0px;

    .panel {
      background: $b-1;
      //border: 1px solid (rgba(0, 0, 0, 0.1));
    }
  }
}
.reviews-component {
  min-height: 66vh;
  .new-review {
    position: relative;
    height: auto;
    border-radius: 9px;
    overflow: hidden;
    transition: height 0.3s ease;
    .panel {
      padding-top: 8px !important;
      //  border-radius: 9px;
    }
  }
}
.media-select {
  margin-left: -16px;
}
:deep(.q-field--filled .q-field__control) {
  //border-radius: 100px !important;
}
</style>
