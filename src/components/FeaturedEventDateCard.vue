<template>
  <div
    class="ed-card"
    :class="{ isPopup }"
    @mouseenter="mouseEnter"
    @mouseleave="mouseLeave"
  >
    <transition appear enter-active-class="animated fadeIn slow">
      <router-link
        v-if="event"
        style="
          text-decoration: none;
          color: inherit;
          z-index: 1;
          display: flex;
          flex-direction: column;
          height: 100%;
        "
        :to="{
          name: 'EventPage',
          params: {
            id: event?.event_id,
            eventDateId: event?.id,
          },
          query: {
            name: event?.name.replace(/ /g, '_'),
            thumbXsUrl: imgThumbUrl,
            location: JSON.stringify({
              lat: event?.location.lat,
              lng: event?.location.lng,
              place_id: event?.location.place_id,
            }),
            dateString: computedDateString,
            locationDescription: event.location.locality,
            description: event.event.description_t || event.event.description,
            tags: JSON.stringify(event?.event.event_tags),
          },
        }"
      >
        <div class="ed-card-bg" :style="getBottomBgImgStyle()" />
        <div
          class="ed-card-content q-pa-lg grow"
          style="
            width: 100%;
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto;
            gap: 1rem;
          "
        >
          <!-- mouseover.stop is to fix a stupid ios bug relating to q-scroll-area having a mouseover event and causing the user to have to double click on items-->

          <div class="flex column justify-between" style="overflow: hidden">
            <div class="flex column">
              <div
                class="ed-card-header flex row justify-between items-start no-wrap ellipsis"
              >
                <div
                  class="flex row items-baseline no-wrap metropolis bold q-mr-sm ellipsis"
                  :class="{
                    'text-large q-mb-md': $q.screen.gt.sm,
                    'q-mb-xs': $q.screen.lt.md,
                  }"
                >
                  <span class="ellipsis text-h5 metropolis bolder"
                    >{{ $t('nearby_view.featured_event') }}:&nbsp;{{
                      event?.name || name
                    }}</span
                  >
                  <q-icon
                    class="q-ml-sm o-080"
                    name="mdi-check-decagram"
                    v-if="event?.event.host"
                  >
                    <q-tooltip
                      :content-class="
                        $q.dark.isActive
                          ? 'bg-black text-white'
                          : 'bg-white text-black'
                      "
                      :offset="[10, 10]"
                      content-style="font-size: 16px"
                    >
                      {{ $t('event.official_page') }}
                    </q-tooltip></q-icon
                  >
                </div>
              </div>

              <div
                class="flex column justify-center card-bottom-text o-070 q-mb-sm q-pr-md"
                style="font-weight: 400; width: 100%"
                v-if="event"
              >
                <div class="flex column ellipsis" style="width: 100%">
                  <span>
                    <q-icon name="las la-clock" class="q-mr-sm" />

                    <span
                      v-if="event.cancelled"
                      class="text-bold"
                      style="color: red"
                      >{{ $t('event_dates.cancelled') }}</span
                    >

                    <span v-else
                      >{{
                        relativeHumanTime(
                          event.start_naive,
                          event.end_naive,
                          event.tz,
                        )
                      }}
                    </span>
                    <span
                      v-if="
                        event.event.rrule &&
                        event.event.rrule.separation_count > 0
                      "
                      class="o-070 no-wrap ellipsis q-ml-sm"
                    >
                      <q-icon
                        size="1em"
                        class="q-mr-sm q-pb-xs"
                        name="las la-redo-alt"
                      />
                      <span v-if="$q.screen.gt.sm">{{
                        simplifiedRecurringPattern(event.event.rrule)
                      }}</span>
                    </span>
                  </span>
                  <div
                    class="flex row items-center no-wrap ellipsis"
                    style="width: 100%; text-transform: capitalize"
                  >
                    <q-icon name="las la-calendar" class="q-mr-sm" />
                    <div class="flex row no-wrap ellipsis">
                      <span v-if="event.date_confirmed">
                        {{ localDateWithWeekday(event.start_naive, event.tz) }}
                      </span>
                      <span v-else>
                        {{ monthYear(event.start_naive, event.tz)
                        }}<span class="o-060"
                          >&nbsp;({{ $t('event_dates.tbc') }})</span
                        >
                      </span>
                    </div>
                  </div>
                  <div style="width: 100%" class="ellipsis">
                    <span class="ellipsis">
                      <q-icon name="las la-map-marker" class="q-mr-sm" />{{
                        event.location.locality
                      }}
                    </span>

                    <span v-if="event.distance != null" class="o-050 ellipsis"
                      >&nbsp;({{
                        Intl.NumberFormat().format(
                          parseInt(Number(event.distance) / 1000),
                        )
                      }}{{ $t('event.km') }})</span
                    >
                  </div>
                </div>
              </div>

              <div
                v-if="event.event && $q.screen.gt.sm"
                class="description grow flex ellipsis q-pr-md items-center o-00"
                style="max-width: 100%"
              >
                {{ event.event.description_t || event.event.description }}
              </div>
              <!-- scroll area here (qscroll or regular) area causes performance issues on android-->

              <div v-else class="flex">
                <div
                  class="tag-container flex row no-wrap"
                  style="overflow-x: hidden"
                  v-if="event?.event?.event_tags?.length > 0"
                >
                  <Tag
                    class="q-mr-xs"
                    v-for="(et, index) in event.event.event_tags"
                    :key="index"
                    :value="et.tag_t || et.tag"
                    noInteraction
                    outlined
                  ></Tag>
                </div>
              </div>
            </div>

            <div class="nav-button-container flex row no-wrap t1 q-mt-lg">
              <q-btn
                flat
                no-caps
                @click.stop="showAddEventDialog()"
                class="nav-button flex items-center justify-center q-mr-sm q-px-md q-py-xs"
              >
                <span>Read More</span>
                <q-icon
                  name="mdi-chevron-right"
                  size="1.2rem"
                  class="q-ml-md"
                  :class="{ 'q-ml-md': $q.screen.gt.sm }"
                />
              </q-btn>

              <q-btn
                @click.stop="() => (sidebarPanel = 'explore')"
                flat
                no-caps
                class="nav-button q-px-md q-py-xs"
              >
                <div class="flex justify-center items-center grow">
                  <span>Visit Website </span>
                  <q-icon name="mdi-link" size="1.3rem" class="q-ml-md" />
                </div>
              </q-btn>
            </div>
          </div>

          <div
            :layout-id="'event-image-' + event.event_id + '-' + imgThumbUrl"
            class="image-container shadow-2xl"
            v-if="imgThumbUrl"
          >
            <div class="image-wrapper">
              <transition appear enter-active-class="animated fadeIn slow">
                <img :src="imgThumbXsUrl" class="placeholder-bg" />
              </transition>
              <transition appear enter-active-class="animated fadeIn slow">
                <img
                  ref="imgThumb"
                  :src="imgThumbUrl"
                  @load="onLoadedThumb"
                  v-show="loadedImage"
                  class="loaded"
                />
              </transition>
            </div>
            <img :src="imgThumbXsUrl" class="sizer" />
          </div>
        </div>
        <div class="q-px-md q-pb-sm q-mb-xs" v-if="event && $q.screen.lt.md">
          <div class="grow flex ellipsis items-center" style="max-width: 100%">
            {{ event.event.description_t || event.event.description }}
          </div>
        </div>
      </router-link>
    </transition>
  </div>
</template>

<script>
import common, { localDayOfMonth } from 'assets/common';
import Tag from 'src/components/Tag.vue';
import { mapWritableState } from 'pinia';
import { useMapStore } from 'src/stores/map';
import CustomQScroll from 'components/CustomQScroll.vue';
import { motion } from 'motion-v';
//import ColorThief from 'colorthief/dist/color-thief.mjs';

export default {
  components: {
    Tag,
    CustomQScroll,
    // motion removed from here
  },
  props: {
    event: Object,
    isPopup: Boolean,
    name: String,
  },
  data() {
    return {
      loadedImage: false,
    };
  },
  methods: {
    onLoadedThumb() {
      this.loadedImage = true;
    },
    mouseEnter() {
      if (this.$q.screen.gt.xs && !this.isPopup)
        this.eventDateHoverMarker = {
          lat: this.event.location.lat,
          lng: this.event.location.lng,
          name: this.event.name,
        };
    },
    mouseLeave() {
      this.eventDateHoverMarker = null;
    },
    getBottomBgImgStyle() {
      if (this.$q.dark.isActive) {
        return `background-image:  url("${this.imgThumbXsUrl}");
        background-size: cover;
        display: inline-block;
        `;
      } else {
        return `background-image:  url("${this.imgThumbXsUrl}");
          background-size: cover;
          display: inline-block;
          `;
      }
    },
  },
  computed: {
    ...mapWritableState(useMapStore, ['eventDateHoverMarker', 'focusMarker']),
    imgThumbUrl() {
      return this.event?.event?.cover_items?.[0]?.thumb_url;
    },
    imgThumbXsUrl() {
      return this.event?.event?.cover_items?.[0]?.thumb_xxs_url;
    },
    computedDateString() {
      if (this.event?.date_confirmed) {
        return this.localDateWithWeekday(this.event.start_naive, this.event.tz);
      } else if (this.event) {
        return this.monthYear(this.event.start_naive, this.event.tz);
      } else return '';
    },
  },
  created() {
    // import common methods
    this.relativeHumanTime = common.relativeHumanTime;
    this.localDateWithWeekday = common.localDateWithWeekday;
    this.monthYear = common.monthYear;
    this.simplifiedRecurringPattern = common.simplifiedRecurringPattern;
    this.localDayOfMonth = localDayOfMonth;
    this.localDay = common.localDay;
  },
  setup() {
    // Expose motion to the template context
    return {
      motion,
    };
  },
};
</script>

<style lang="scss" scoped>
.body--dark {
  .ed-card {
    // outline: 1px solid black;
    border-top: 1px solid rgba(64, 64, 64);
    background: linear-gradient($bi-2, $bi-3);

    .ed-card-bg {
      background: $bi-3;
      opacity: 0.2;
    }
    .ed-card-content {
      .image-container {
        background: $bi-3;
      }
    }
    .card-background {
      background: $bi-4;
      opacity: 0.8;
      transition: opacity 0.2s ease;
    }

    .event-info {
      color: $ti-2;
    }
  }

  .tag-container {
    .tag {
      color: $ti-1 !important;
      border: 1px solid rgba(255, 255, 255, 0.2) !important;
    }
  }
}

.body--light {
  .ed-card {
    color: white;
    border-top: 1px solid rgba(150, 150, 150);

    box-shadow: rgba(0, 0, 0, 0.12) 0px 3px 8px;
    font-smooth: always;
    //background: linear-gradient($bi-2, rgb(100, 100, 100));
    background: linear-gradient($bi-3, rgb(48, 48, 48));
    .card-background {
      //background: #181818;
      opacity: 0.8;
      transition: opacity 0.2s ease;
    }
    .ed-card-bg {
      opacity: 0.2;
      background: white;
      transition: opacity 0.2s ease;
    }
    .ed-card-content {
      border-top: 1px solid (rgba(255, 255, 255, 0.2));

      color: white !important;
      .image-container {
        background: $bi-3;
      }
    }

    .event-info {
    }
  }
}

.ed-card {
  height: 100%;
  //min-height: 238.5px;
  border: none;
  border-radius: 18px;
  direction: ltr;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: all 0.2s ease;
  overflow: hidden;
  position: relative;
  transform: translate3d(0, 0, 0);
  width: 100%;

  @supports (font: -apple-system-body) and (-webkit-appearance: none) {
    -webkit-backface-visibility: hidden;
    -webkit-transform: translate3d(0, 0, 0);
    // translate3d is a hack for safari to force gpu rendering of blur()
  }

  &:before {
    content: '';
    position: absolute;
    width: 100%;
    height: 100%;
    background: rgba(255, 255, 255, 0.05);
    z-index: 10;
    opacity: 0;
    transition: opacity 0.3s;
    pointer-events: none;
    border-radius: 9px;
    z-index: 5;
  }

  &:hover {
    //transform: scale(1.01) translateY(0px);
    &:before {
      opacity: 1;
    }
  }

  .ed-card-bg {
    //border-radius: 9px;
    z-index: 1;
    filter: blur(100px);
    transform: rotate(180deg) scaleX(-1) scale(2);
    position: absolute;
    height: 100%;
    width: 100%;

    mix-blend-mode: soft-light;
    /* Safari Only*/
    @supports (font: -apple-system-body) and (-webkit-appearance: none) {
      transform: rotate(180deg) scaleX(-1) scale(2) translate3d(0, 0, 0);
      // translate3d is a hack for safari to force gpu rendering of blur()
    }
  }
  .description {
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    max-height: 60px; // height of 3 lines of text

    @supports (-webkit-line-clamp: 3) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: initial;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
    }
  }

  .nav-button-container {
    .nav-button {
      width: unset;
      border: 1px solid $bi-4;
    }
  }
  .ed-card-content {
    position: relative;
    transition: opacity 0.3s ease;
    z-index: 1;
    @supports (font: -apple-system-body) and (-webkit-appearance: none) {
      -webkit-backface-visibility: hidden;
      -webkit-transform: translate3d(0, 0, 0);
      // translate3d is a hack for safari to force gpu rendering of blur()
    }

    .tag-container {
      :deep(.tag) {
        font-size: small;
        background: transparent !important;
        border: 1px solid rgba(255, 255, 255, 0.48) !important;
      }
    }

    .ed-card-header {
      //font-size: 1rem;
      max-width: 100%;
      opacity: 1;
      //color: white !important;
      z-index: 2;
    }
    .card-bottom-text {
      position: relative;
      z-index: 2;
      //color: white !important;
      font-size: small;
    }

    .image-container {
      position: relative;
      height: 100%; // from flex parent

      // The sizer image will determine the width
      .sizer {
        height: 100%;
        width: auto;
        opacity: 0;
        display: block; // important
        pointer-events: none;
      }

      .image-wrapper {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border-radius: 9px; // user wants border-radius
        overflow: hidden; // needed to clip the scaled background
        z-index: 1;

        .placeholder-bg {
          position: absolute;
          width: 100%;
          height: 100%;
          object-fit: cover; // cover the area
          transform: scale(1.2);
          filter: blur(2px);
          z-index: 2;
          pointer-events: none;
        }

        .loaded {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          z-index: 3;
          pointer-events: none;
        }
      }
    }
  }

  .event-info {
    z-index: 1;
    .tag-container {
      display: flex;
      flex-direction: row;
      width: 100%;
      //overflow: hidden;
    }
  }
}

// sm
@media only screen and (max-width: 1023px) {
  .ed-card {
    &:before {
      display: none;
      //opacity: 1;
    }
    &:hover {
      //transform: scale(1.01) translateY(0px);
    }
    .ed-card-content {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 9px;
      margin-bottom: 8px;
      box-shadow: rgba(0, 0, 0, 0.1) 0px 25px 20px -20px;
    }
    .description {
      font-size: small;
    }
  }
}

// desktop
@media only screen and (min-width: 1024px) {
  .ed-card {
    &:before {
      //display: none;
      //opacity: 1;
    }
    &:hover {
      //transform: scale(1.01) translateY(0px);
    }
    .ed-card-content {
      .image-container {
      }
    }
  }
}
</style>
