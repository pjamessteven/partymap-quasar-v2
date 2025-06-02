<template>
  <div class="date-header-wrapper">
    <div
      class="date-header lex row no-wrap grow ellipsis"
      :class="{
        ' q-pb-md q-px-lg    t1   ': $q.screen.gt.sm,
        'q-px-sm q-ml-xs q-py-md t1  ': $q.screen.lt.md,
      }"
    >
      <span v-if="!!altLabel">{{ altLabel }}</span>
      <span v-else-if="dateString">{{ dateString }}</span
      >:

      <slot />
      <!--
      <q-separator class="grow q-ml-md" v-if="$q.screen.gt.lg" />
      -->
    </div>
    <div class="date-header-shadow" />
  </div>
</template>
<script>
import { default as dayjs } from 'dayjs';

export default {
  props: {
    date: String,
    altLabel: String,
  },
  components: {},
  computed: {
    dateString() {
      if (this.date) {
        return (
          this.$t('browse_page.upcoming_events') +
          ' | ' +
          dayjs(this.date).format('MMMM YYYY')
        );
      } else {
        return '';
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.date-header-wrapper {
  position: sticky;
  top: 0px;
  width: 100%;
  z-index: 501;
  //box-shadow: 0px -4px 6px rgba(0, 0, 0, 0.1);
  //border-top-left-radius: 18px;
  //border-top-right-radius: 18px;
  //overflow: hidden;
  .date-header {
    height: 100%;
    position: relative;
    //position: absolute;
    width: 100%;
    display: flex;
    align-items: center;
    font-size: 1rem;
    font-weight: 800;
    font-family: 'Metropolis';
    text-transform: capitalize;
    &:lang(ru) {
      font-family: 'InterDisplay';
    }
  }

  &:has(.date-header-wrapper[style*='top: 0px']) .date-header {
    box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
  }
}

.body--light {
  .date-header {
    background: white;
  }
}
.body--dark {
  .date-header {
    background: black;
  }
}
@media only screen and (max-width: 599px) {
  .body--light {
    .date-header {
    }
  }
  .body--dark {
    .date-header {
    }
  }
  .date-header-wrapper {
    top: 0px;
    width: 100%;
    z-index: 501;
    box-shadow: unset;
    border-top-left-radius: unset;
    border-top-right-radius: unset;
    .date-header {
      //width: calc(100% - 64px) !important;
      //padding-right: 64px !important;
      font-size: unset;
      font-size: unset;
      font-weight: 700;
    }
  }
}
</style>
