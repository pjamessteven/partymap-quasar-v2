<template>
  <div class="review flex column q-mt-md q-pa-md">
    <div class="flex row t3 items-center justify-between q-mb-sm">
      <span>
        <RouterLink
          class="link-hover"
          :to="{
            name: 'UserPage',
            params: { username: _review.creator.username },
          }"
          >{{ _review.creator.username }}</RouterLink
        >&nbsp;
        <q-badge
          v-if="true || _review.creator.username === event.host"
          class="q-my-xs q-mr-sm"
          color="primary"
          :label="$t('event_activity.event_host')"
        />•&nbsp;

        {{ timeAgo(_review.created_at) }}
      </span>
      <q-btn flat icon="mdi-dots-vertical" class="q-px-sm t4" size="sm">
        <q-tooltip
          :content-class="
            $q.dark.isActive ? 'bg-black text-white' : 'bg-white text-black'
          "
          :offset="[10, 10]"
          content-style="font-size: 16px"
        >
          {{ $t('sidebar.more') }}
        </q-tooltip>
        <q-menu
          transition-show="jump-down"
          transition-hide="jump-up"
          anchor="bottom right"
          self="top right"
        >
          <!-- SHOW REPORT if not creator -->
          <q-item
            v-if="
              _review.creator?.username !== currentUser?.username ||
              !currentUser
            "
            v-close-popup
            v-ripple
            v-on:click="showingReportDialog = true"
            clickable
          >
            <q-item-section avatar>
              <q-icon name="mdi-alert-circle-outline" />
            </q-item-section>
            <q-item-section>
              <q-item-label>
                {{ $t('event_activity.report_post') }}
              </q-item-label>
            </q-item-section>
          </q-item>
          <!-- SHOW delete if admin or creator -->
          <q-item
            v-if="
              _review.creator?.username == currentUser?.username ||
              currentUser?.role > 20
            "
            v-close-popup
            v-ripple
            v-on:click="handleDeleteReview"
            clickable
          >
            <q-item-section avatar>
              <q-icon name="mdi-delete" />
            </q-item-section>
            <q-item-section>
              <q-item-label>{{
                $t('event_activity.delete_post')
              }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-menu>
      </q-btn>
    </div>

    <div class="text-large">
      <span v-if="showOriginal"> {{ _review.text }} </span
      ><span v-else>
        {{ _review.text_t || _review.text }}
      </span>
      <span v-if="isTranslation">
        <p />

        <span class="o-040" v-if="!showOriginal">
          - {{ $t('translate.translated') }}&nbsp;</span
        >
        <span class="o-040 link-hover" @click="showOriginal = !showOriginal"
          >[<span v-if="!showOriginal">{{ $t('translate.show_original') }}</span
          ><span v-else>{{ $t('translate.show_translation') }}</span
          >]</span
        >
      </span>
    </div>
    <CustomQScroll
      horizontal
      class="media-scroll-area q-mt-md"
      style="width: 100%; height: 148px"
      v-if="_review.media_items?.length > 0"
    >
      <div class="flex row grow no-wrap items-start">
        <div
          v-for="(item, index) in _review.media_items"
          class="item-wrapper"
          :key="index"
        >
          <div
            class="item-wrapper-inner"
            ref="itemWrapperInner"
            @click="currentMediaItemIndex = index"
          >
            <video
              v-if="item.v_low_url && item.v_low_url.length > 0"
              class="video"
              loop
              muted
              :poster="item.poster_url"
            >
              <source
                :src="item.v_low_url"
                type="video/webm"
                class="image-thumb"
                `
              />
            </video>
            <img :src="item.thumb_xs_url" v-else />
          </div>
        </div>
      </div>
    </CustomQScroll>
    <GalleryDialog
      v-if="_review.media_items?.length > 0"
      :open="currentMediaItemIndex != null"
      :items="_review.media_items"
      :showThumbnails="true"
      :currentItemIndex="currentMediaItemIndex"
      @onClose="currentMediaItemIndex = null"
    />
    <div class="flex row q-mt-sm justify-end t3">
      <q-btn
        flat
        :label="$t('event_activity.react')"
        icon="mdi-emoticon-outline"
        no-caps
        @click="showingReactions = true"
      >
        <q-menu anchor="bottom middle" self="top middle">
          <q-card class="q-pa-none">
            <q-card-section class="q-px-sm q-py-none flex row q-gutter-xs">
              <q-btn
                flat
                dense
                label="❤️"
                @click="handleReact('love')"
                size="lg"
              />
              <q-btn
                flat
                dense
                label="😃"
                @click="handleReact('grin')"
                size="lg"
              />
              <q-btn
                flat
                dense
                label="🤣"
                @click="handleReact('laugh')"
                size="lg"
              />
              <q-btn
                flat
                dense
                label="🔥"
                @click="handleReact('fire')"
                size="lg"
              />
              <q-btn
                flat
                dense
                label="🤘"
                @click="handleReact('metal')"
                size="lg"
              />
              <q-btn
                flat
                dense
                label="😭"
                @click="handleReact('cry')"
                size="lg"
              />
              <q-btn
                flat
                dense
                label="😡"
                @click="handleReact('angry')"
                size="lg"
              />
              <q-btn
                flat
                dense
                label="🤮"
                @click="handleReact('vomit')"
                size="lg"
              />
            </q-card-section>
          </q-card>
        </q-menu>

        <q-tooltip>{{ $t('event_activity.react') }}</q-tooltip>
      </q-btn>
      <q-btn
        flat
        icon="mdi-reply"
        :label="$t('event_activity.reply')"
        @click="showReplyBox = !showReplyBox"
        class=""
        no-caps
      >
        <q-tooltip>{{ $t('event_activity.reply') }}</q-tooltip>
      </q-btn>
    </div>

    <q-input
      v-if="showReplyBox"
      v-model="replyText"
      filled
      autogrow
      class="q-mt-sm"
      :placeholder="$t('event_activity.write_reply')"
    >
      <template v-slot:after>
        <q-btn round dense flat icon="send" @click="handleSendReply" />
      </template>
    </q-input>

    <q-dialog v-model="showingReportDialog">
      <ReportDialog
        :reviewId="_review.id"
        :mode="'reportReview'"
        @closeDialog="showingReportDialog = false"
      />
    </q-dialog>
  </div>
</template>

<script>
import { useAuthStore } from 'src/stores/auth';
import { mapState, mapWritableState, mapActions } from 'pinia';
import CustomQScroll from 'components/CustomQScroll.vue';
import common from 'src/assets/common';
import GalleryDialog from 'components/EventPage/Gallery/GalleryDialog.vue';
import ReportDialog from 'components/EventPage/ReportDialog.vue';
import { deleteReviewRequest } from 'src/api';
import { useEventStore } from 'src/stores/event';

export default {
  components: {
    ReportDialog,
    GalleryDialog,
    CustomQScroll,
  },
  props: {
    review: { type: Object },
  },
  data() {
    return {
      _review: this._review,
      currentMediaItemIndex: null,
      loading: false,
      showingReportDialog: false,
      showOriginal: false,
      showReplyBox: false,
      replyText: '',
      showingReactions: false,
    };
  },
  watch: {},
  computed: {
    ...mapState(useAuthStore, ['currentUser']),
    ...mapWritableState(useEventStore, ['event']),
    currentUserIsCreator() {
      return this.currentUser.username === this._review.creator.username;
    },
    isTranslation() {
      return this._review?.text_t && this._review.text !== this._review?.text_t;
    },
  },
  methods: {
    ...mapActions(useEventStore, ['reloadEvent', 'addReview', 'reactReview']),
    handleReact(reaction) {
      this.showingReactions = false;
      // TODO: Implement reaction API call
      console.log('Reacted with:', reaction);
    },
    async handleSendReply() {
      if (!this.replyText.trim()) return;
      try {
        await this.addReview({
          text: this.replyText,
          parent_id: this.parent_id || undefined,
        });
        this.replyText = '';
        this.showReplyBox = false;
      } finally {
        this.loading = false;
      }
    },
    handleDeleteReview() {
      this.$q
        .dialog({
          title: 'Delete review',
          message: 'Are you sure? ',
          color: 'primary',
          cancel: true,
        })
        .onOk(async () => {
          const progressDialog = this.$q.dialog({
            title: 'Deleting...',
            color: 'primary',
            progress: true, // we enable default settings
            cancel: false,
            persistent: true, // we want the user to not be able to close it
            ok: false,
          });
          try {
            await deleteReviewRequest(this._review.id);
            this.reloadEvent();
          } catch {}

          progressDialog.hide();
        });
    },
  },
  created() {
    this.timeAgo = common.timeAgo;
  },
};
</script>

<style lang="scss" scoped>
.body--dark {
  .review {
    background-color: $bi-2;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
  :not(:last-child).review {
    //border-left: 1px solid rgba(255, 255, 255, 0.3);
    border-bottom: 1px solid rgba(255, 255, 255, 0.3);
    padding-bottom: 16px;
  }
}
.body--light {
  .review {
    background-color: $b-2;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  }
  :not(:last-child).review {
    //border-left: 1px solid rgba(255, 255, 255, 0.3);
    padding-bottom: 16px;
  }
}

:not(:last-child).review {
  //border-left: 1px solid rgba(255, 255, 255, 0.3);
  padding-bottom: 16px;
}

.review {
  border-radius: 9px;
  .item-wrapper {
    position: relative;
    margin-right: 16px;
    height: 128px;
    width: 128px;
    overflow: visible;
    display: flex;
    justify-content: center;
    align-content: center;
    align-items: center;

    .item-wrapper-inner {
      max-height: 100%;
      height: 100%;
      width: 100%;
      position: relative;
      display: flex;
      justify-content: center;
      align-content: center;
      align-items: center;
      background: white;

      img,
      video {
        cursor: pointer;
        max-height: 100%;
        max-width: 100%;
        height: 100%;
        width: 100%;
        object-fit: cover;
        display: block;
        opacity: 1;
        transition: opacity 0.3s;
        &:hover {
          opacity: 0.8;
        }
      }
    }
  }
}

.reaction-btn {
  transition: transform 0.2s;
  &:hover {
    transform: scale(1.2);
  }
}

:deep(.q-field--filled .q-field__control) {
  //border-radius: 100px !important;
}
</style>
event_activity: { reply: 'Reply', react: 'React', write_reply: 'Write your
reply...' }
