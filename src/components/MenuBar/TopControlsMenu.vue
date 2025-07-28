<template>
  <div class="top-controls inter">
    <div class="flex column">
      <div class="flex row justify-between items-center">
        <div class="text-h5 metropolis bold q-pl-md"></div>
        <q-btn
          v-close-popup
          icon="mdi-close"
          class="q-pa-md"
          style="border-radius: 0px !important"
          flat
        />
      </div>
      <q-item
        clickable
        v-if="currentUser && $q.screen.lt.sm"
        v-on:click="
          $router.push({
            name: 'UserPage',
            params: { id: currentUser.username },
          })
        "
      >
        <q-avatar
          size="32px"
          color="primary"
          :icon="currentUser?.avatar?.thumb_url ? undefined : 'las la-user'"
        >
          <img
            v-if="currentUser?.avatar?.thumb_url"
            :src="currentUser.avatar.thumb_url"
          />
        </q-avatar>

        <q-item-section>
          <div class="username inter bold text-large q-ml-md">
            {{ currentUser.username }}
          </div>
        </q-item-section>
      </q-item>

      <q-separator
        inset
        class="q-mt-sm"
        v-if="currentUser && $q.screen.lt.sm"
      />

      <q-item
        v-if="!currentUser"
        v-ripple
        v-on:click="
          $router.push({
            path: '/login',
            query: { from: $route.path },
          })
        "
        clickable
      >
        <q-item-section avatar>
          <q-icon name="las la-sign-in-alt" />
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ $t('sidebar.login') }}</q-item-label>
        </q-item-section>
      </q-item>

      <q-item
        v-if="currentUser"
        class="q-mt-sm"
        v-ripple
        v-on:click="handleLogout"
        clickable
      >
        <q-item-section avatar>
          <q-icon name="mdi-logout-variant" v-if="!logoutLoading" />
          <q-spinner-ios
            v-else
            size="1.5rem"
            :color="$q.dark.isActive ? 'white' : 'black'"
          />
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ $t('sidebar.logout') }}</q-item-label>
        </q-item-section>
      </q-item>
      <q-item v-ripple @click="showAddEventDialog()" clickable>
        <q-item-section avatar>
          <q-icon name="mdi-plus" />
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ $t('top_controls.submit_event') }}</q-item-label>
        </q-item-section>
      </q-item>
      <q-item
        v-if="currentUser && currentUser.role >= 30"
        v-ripple
        v-on:click="$router.push({ name: 'AdminPage' })"
        clickable
      >
        <q-item-section avatar>
          <q-icon name="mdi-shield-account-outline" />
        </q-item-section>
        <q-item-section>
          <q-item-label>Administration</q-item-label>
        </q-item-section>
      </q-item>

      <q-item
        v-ripple
        v-on:click="$router.push({ name: 'ActivityPage' })"
        clickable
      >
        <q-item-section avatar>
          <q-icon name="mdi-format-list-bulleted" />
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ $t('top_controls.all_activity') }}</q-item-label>
        </q-item-section>
      </q-item>

      <q-item
        v-if="currentUser"
        v-ripple
        v-on:click="$router.push({ name: 'ManageAccount' })"
        clickable
      >
        <q-item-section avatar>
          <q-icon name="las la-cog" />
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ $t('sidebar.my_account') }}</q-item-label>
        </q-item-section>
      </q-item>

      <q-separator inset class="q-my-sm" />

      <q-item v-ripple v-on:click="showAboutDialog = true" clickable>
        <q-item-section avatar>
          <q-icon name="las la-hand-peace" />
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ $t('sidebar.about') }} PartyMap</q-item-label>
        </q-item-section>
      </q-item>

      <q-item v-ripple v-on:click="showFeedbackDialog = true" clickable>
        <q-item-section avatar>
          <q-icon name="las la-comment" />
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ $t('feedback.give_feedback') }}</q-item-label>
        </q-item-section>
      </q-item>

      <q-separator inset class="q-mt-sm q-mb-none" />

      <div class="flex row items-center">
        <q-icon name="las la-adjust" size="sm" class="q-ml-md" />
        <div class="flex column grow">
          <q-item-label header class="q-pb-none" style="margin-top: -4px">{{
            $t('top_controls.dark_mode')
          }}</q-item-label>
          <q-item style="margin-top: -16px; margin-bottom: -8px">
            <q-select
              borderless
              dense
              behavior="menu"
              class="flex grow"
              :model-value="darkMode"
              :options="darkModeOptions"
              emit-value
              @update:model-value="setDarkMode"
              square
              map-options
            />
          </q-item>
        </div>
      </div>

      <q-separator inset class="q-my-none" />

      <div class="flex row items-center no-wrap">
        <q-icon name="las la-map" size="sm" class="q-ml-md" />
        <div class="flex column grow">
          <q-item-label header class="q-pb-none" style="margin-top: -4px">{{
            $t('top_controls.map_options')
          }}</q-item-label>
          <q-item style="margin-top: -16px; margin-bottom: -8px">
            <q-select
              borderless
              dense
              behavior="menu"
              class="flex grow"
              v-model="mapStyle"
              :options="mapStyleOptions"
              emit-value
              square
              map-options
            />
          </q-item>
        </div>
      </div>
      <q-separator inset class="q-my-none" />

      <div class="flex row items-center no-wrap">
        <q-icon name="las la-language" size="sm" class="q-ml-md" />
        <div class="flex column grow">
          <q-item-label header class="q-pb-none" style="margin-top: -4px">{{
            $t('top_controls.lang_options')
          }}</q-item-label>

          <q-item style="margin-top: -16px">
            <q-select
              borderless
              dense
              behavior="menu"
              menu-self="bottom start"
              :menu-offset="[0, 112]"
              class="flex grow"
              :model-value="currentLanguage"
              @update:model-value="setLanguage"
              :options="localeOptions"
              emit-value
              square
              map-options
            />
          </q-item>
        </div>
      </div>
      <BackdropBlurDialog
        v-model="showFeedbackDialog"
        transition-show="jump-up"
        transition-hide="jump-down"
      >
        <component
          v-if="FeedbackDialog"
          :is="FeedbackDialog"
          @closeDialog="showFeedbackDialog = false"
        />
      </BackdropBlurDialog>
      <BackdropBlurDialog
        v-model="showAboutDialog"
        transition-show="jump-up"
        transition-hide="jump-down"
      >
        <component v-if="AboutDialog" :is="AboutDialog" />
      </BackdropBlurDialog>
    </div>
  </div>
</template>
<script>
import { mapActions, mapState, mapWritableState } from 'pinia';
import { useAuthStore } from 'src/stores/auth';
import { useMainStore } from 'src/stores/main';
import { useMapStore } from 'src/stores/map';
import { i18n, setI18nLanguage, loadLocaleMessages } from 'src/boot/i18n.ts';
import { supportedLocales } from 'src/i18n/index.mjs';
import BackdropBlurDialog from '../BackdropBlurDialog.vue';
export default {
  name: 'TopControlsMenu',
  components: {
    BackdropBlurDialog,
  },
  data() {
    return {
      logoutLoading: false,
      mobilePosterView: false,
      showFeedbackDialog: false,
      showAboutDialog: false,
      FeedbackDialog: null,
      AboutDialog: null,
      AddEventDialog: null,
      darkModeOptions: [
        { label: this.$t('top_controls.auto'), value: 'auto' },

        { label: this.$t('top_controls.on'), value: true },
        { label: this.$t('top_controls.off'), value: false },
      ],
      mapStyleOptions: [
        { label: this.$t('nav.satellite_map'), value: 'satellite' },
        { label: this.$t('nav.highcontrast_map'), value: 'monochrome' },
        { label: this.$t('nav.transport_map'), value: 'classic' },
      ],
      // { label: this.$t('nav.satellite_map') + ' 3D', value: 'satellite-3d' },

      localeOptions: Object.values(supportedLocales),
    };
  },
  methods: {
    ...mapActions(useMainStore, ['setLocale', 'setDarkMode']),
    async setLanguage(lang) {
      await this.loadLocaleMessages(i18n, lang);
      this.setI18nLanguage(i18n, lang);
      this.setLocale(lang);
      this.languagePref = lang;
      this.$router.replace({
        ...this.$route,
        params: { lang },
      });
    },
    ...mapActions(useAuthStore, ['logout']),
    async handleLogout() {
      this.logoutLoading = true;
      await this.logout();
      this.logoutLoading = false;
    },
    showAddEventDialog() {
      if (!this.AddEventDialog) {
        return;
      }
      this.$q
        .dialog({
          parent: this,
          component: this.AddEventDialog,
        })
        .onOk((data) => {
          if (!this.currentUser && data.host) {
            this.$router.push({ name: 'Login' });
          } else if (data.host) {
            this.$router.push({
              name: 'AddEventHost',
            });
          } else {
            this.$router.push({
              name: 'AddEventPublic',
            });
          }
        });
    },
  },
  watch: {
    mobilePosterView(newv, oldv) {
      if (newv) {
        this.compactView = false;
        this.groupEventsByMonth = false;
      } else {
        this.compactView = true;
        this.groupEventsByMonth = true;
      }
    },
    route() {
      this.showAboutDialog = false;
      this.showFeedbackDialog = false;
    },
  },
  computed: {
    currentLanguage() {
      return i18n.global.locale.value;
    },
    darkMode() {
      return this.$q.dark.mode;
    },
    route() {
      return this.$route;
    },
    ...mapState(useAuthStore, ['currentUser']),
    ...mapWritableState(useMainStore, [
      'compactView',
      'groupEventsByMonth',
      'disableAnimations',
      'languagePref',
      'darkModePref',
    ]),
    ...mapWritableState(useMapStore, ['mapStyle']),
  },
  beforeMount() {
    if (!this.compactView && !this.groupEventsByMonth) {
      this.mobilePosterView = true;
    }
  },
  async created() {
    this.setI18nLanguage = setI18nLanguage;
    this.loadLocaleMessages = loadLocaleMessages;
    this.supportedLocales = supportedLocales;

    const [feedback, about, addEvent] = await Promise.all([
      import('components/dialogs/FeedbackDialog.vue'),
      import('components/dialogs/AboutDialog/AboutDialog.vue'),
      import('components/dialogs/AddEventDialog.vue'),
    ]);
    this.FeedbackDialog = feedback.default;
    this.AboutDialog = about.default;
    this.AddEventDialog = addEvent.default;
  },
};
</script>

<style lang="scss" scoped>
.username {
  white-space: nowrap;
}

.q-item__label {
  white-space: nowrap;
}

.top-controls {
  min-width: 180px;
}
@media only screen and (max-width: 1023px) {
}
</style>
