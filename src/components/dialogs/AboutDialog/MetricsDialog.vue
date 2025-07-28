<template>
  <q-card class="metrics-dialog dialog-card fullscreen-mobile-card">
    <q-card-section class="header row items-center dialog-card-header">
      <div class="inter bolder text-h6">Site Metrics</div>
      <q-space />
      <q-btn icon="close" flat round dense v-close-popup />
    </q-card-section>

    <q-card-section class="t2 dialog-card-content q-pa-md">
      <q-card bordered flat class="q-pa-md">
        <div class="text-h6 q-mb-md">Select Date Range:</div>

        <div class="flex row items-center q-gutter-sm">
          <q-input
            style="width: 120px"
            dense
            label="from"
            hide-bottom-space
            v-model="filters.startDate"
            mask="date"
            :rules="['date']"
          >
          </q-input>

          <q-input
            style="width: 120px"
            label="to"
            dense
            hide-bottom-space
            v-model="filters.endDate"
            mask="date"
            :rules="['date']"
          >
          </q-input>

          <q-btn
            color="primary"
            flat
            icon="refresh"
            @click="fetchMetrics"
            :loading="loading"
          />
        </div>
      </q-card>
      <div class="q-gutter-md flex graph-and-table q-mt-sm">
        <div
          v-if="countriesMetrics && countriesMetrics.country_rankings?.length"
          class="flex column"
        >
          <q-card bordered flat style="max-width: 400px">
            <div class="text-h6 text-center q-pa-md">
              Visitor Country Distribution
            </div>

            <q-card-section>
              <Pie
                :data="chartData"
                :options="chartOptions"
                css-classes="chart-container"
              />
            </q-card-section>
          </q-card>
        </div>
        <div class="q-my-md grow">
          <q-inner-loading :showing="loading && !countriesMetrics">
            <q-spinner size="50px" color="primary" />
          </q-inner-loading>

          <div v-if="error" class="text-negative q-mb-md">
            {{ error }}
          </div>

          <q-card
            bordered
            flat
            v-if="
              countriesMetrics &&
              countriesMetrics.total_page_views !== undefined
            "
          >
            <div class="text-h6 text-center q-pa-md">
              Top pages and interactions by country
            </div>
            <q-table
              flat
              bordered
              :rows="[
                {
                  country: 'Total',
                  unique_visitors: countriesMetrics.total_unique_visitors,
                  page_views: countriesMetrics.total_page_views,
                },
                ...countriesMetrics.country_rankings.map((c) => ({
                  ...c,
                })),
              ]"
              :columns="countryColumns"
              row-key="country"
              hide-pagination
              :rows-per-page-options="[0]"
              v-if="
                countriesMetrics.country_rankings &&
                countriesMetrics.country_rankings.length
              "
            >
              <template v-slot:header="props">
                <q-tr :props="props">
                  <q-th auto-width />
                  <q-th
                    v-for="col in props.cols"
                    :key="col.name"
                    :props="props"
                  >
                    {{ col.label }}
                  </q-th>
                </q-tr>
              </template>
              <template v-slot:body="props">
                <q-tr :props="props">
                  <q-td auto-width>
                    <q-btn
                      size="sm"
                      round
                      flat
                      dense
                      @click="toggleRowExpansion(props)"
                      :icon="props.expand ? 'remove' : 'add'"
                    />
                  </q-td>
                  <q-td
                    v-for="col in props.cols"
                    :key="col.name"
                    :props="props"
                  >
                    {{ col.value }}
                  </q-td>
                </q-tr>
                <q-tr v-if="props.expand">
                  <q-td colspan="100%">
                    <div v-if="countryUrlData[props.row.country]">
                      <q-table
                        flat
                        bordered
                        :rows="countryUrlData[props.row.country]"
                        :columns="urlColumns"
                        row-key="url"
                        @request="onRequest"
                        :rows-per-page-options="[0]"
                      >
                        <template v-slot:body-cell-url="props">
                          <td>
                            <a :href="props.row.display_url || props.row.url">{{
                              props.row.name || props.row.url
                            }}</a>
                            ({{ props.row.type }})
                          </td>
                        </template></q-table
                      >
                    </div>
                    <div v-else class="text-center q-pa-md">
                      <q-spinner size="sm" color="primary" />
                      Loading URL data...
                    </div>
                  </q-td>
                </q-tr>
              </template>
              <template v-slot:no-data>
                <q-card-section class="full-width text-center">
                  <q-icon name="public" size="lg" color="grey" />
                  <div class="text-grey q-mt-sm">
                    No country data available for the selected period.
                  </div>
                </q-card-section>
              </template>
            </q-table>
            <p v-else class="text-grey-7 q-mt-md">
              No country data available for the selected period.
            </p>
          </q-card>
          <div v-else-if="!loading && !error">
            <q-card-section class="full-width text-center">
              <q-icon name="public" size="lg" color="grey" />
              <div class="text-grey q-mt-sm">
                Click 'Refresh Metrics' to load country data.
              </div>
            </q-card-section>
          </div>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>
<script>
import { default as dayjs } from 'dayjs';
import { getUrlMetrics, getCountryMetrics } from 'src/api';
import { Pie } from 'vue-chartjs';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

import { mapState } from 'pinia';
import { useAuthStore } from 'src/stores/auth';

export default {
  name: 'MetricsDialog',
  components: { Pie },
  data() {
    const now = dayjs().add(1, 'day');
    const thirtyDaysAgo = now.subtract(30, 'day');
    return {
      countryUrlData: {},
      filters: {
        startDate: thirtyDaysAgo.format('YYYY/MM/DD'),
        endDate: now.format('YYYY/MM/DD'),
        limit: 10,
        sortBy: 'views',
        desc: true,
      },
      loading: false,
      error: false,
      urlMetrics: null,
      countriesMetrics: null,
      // Options for Q-Select components

      sortByOptions: [
        { label: 'Interactions', value: 'views' },
        { label: 'Unique Views', value: 'unique_views' },
        { label: 'Average Speed', value: 'avg_speed' },
        { label: 'Error Rate', value: 'error_rate' },
        { label: 'URL', value: 'url' },
      ],
      sortOrderOptions: [
        { label: 'Descending', value: true },
        { label: 'Ascending', value: false },
      ],

      // Column definitions for Q-Table
      countryColumns: [
        {
          name: 'country',
          required: true,
          label: 'Country',
          align: 'left',
          field: 'country',
          sortable: true,
        },
        {
          name: 'visitors',
          label: 'Visitors',
          align: 'right',
          field: 'unique_visitors',
          sortable: true,
        },
        {
          name: 'views',
          label: 'Interactions',
          align: 'right',
          field: 'page_views',
          sortable: true,
        },
      ],
      urlColumns: [
        {
          name: 'url',
          required: true,
          label: 'URL',
          align: 'left',
          field: 'url',
          sortable: true,
        },
        {
          name: 'views',
          label: 'Views',
          align: 'right',
          field: 'views',
          sortable: true,
        },
        {
          name: 'unique_views',
          label: 'Unique Views',
          align: 'right',
          field: 'unique_views',
          sortable: true,
        },
        {
          name: 'avg_speed',
          label: 'Avg Speed (s)',
          align: 'right',
          field: (row) =>
            row.avg_speed !== null ? row.avg_speed.toFixed(2) : 'N/A',
          sortable: true,
        },
        {
          name: 'error_count',
          label: 'Errors',
          align: 'right',
          field: 'error_count',
          sortable: true,
        },
        {
          name: 'error_rate',
          label: 'Error Rate (%)',
          align: 'right',
          field: (row) => row.error_rate.toFixed(2),
          sortable: true,
        },
      ],
    };
  },
  methods: {
    /**
     * Formats a date string from HTML input (YYYY-MM-DDTHH:MM) to ISO 8601 with 'Z' for UTC.
     * This is the format your Flask endpoint expects.
     */
    formatDateToISO(dateString) {
      if (!dateString) return null;
      // dayjs can parse 'YYYY-MM-DDTHH:mm' directly
      return dayjs(dateString)
        .toISOString()
        .replace(/\.\d{3}Z$/, 'Z'); // Ensure no milliseconds and ends with 'Z'
    },

    /**
     * Formats an ISO 8601 string for human-readable display using Day.js.
     */
    formatDateDisplay(isoString) {
      if (!isoString) return 'N/A';
      // Use Day.js to parse and format
      return dayjs(isoString).format('YYYY-MM-DD HH:mm:ss'); // Example format, customize as needed
    },
    sortCountryUrlData(rows, sortBy, descending) {
      console.log(col);
    },
    async fetchCountryUrls(country) {
      try {
        const params = {
          start_time: this.formatDateToISO(this.filters.startDate),
          end_time: this.formatDateToISO(this.filters.endDate),
          limit: 100,
          country: country === 'Total' ? null : country,
          sort: 'unique_views',
          desc: true,
        };

        const response = await getUrlMetrics(params);
        // Update countryUrlData reactively
        this.countryUrlData = {
          ...this.countryUrlData,
          [country]: response.data.url_rankings,
        };
      } catch (err) {
        console.error('Error fetching country URLs:', err);
        this.error = `Failed to fetch URLs for ${country}.`;
      }
    },

    async toggleRowExpansion(props) {
      const country = props.row.country;
      props.expand = !props.expand;

      if (props.expand && !this.countryUrlData[country]) {
        await this.fetchCountryUrls(country);
        // Force update to ensure the table re-renders with new data
        this.$forceUpdate();
      }
    },
    onRequest(props) {
      console.log(props);
    },
    async fetchMetrics() {
      this.loading = true;
      this.error = null;
      this.urlMetrics = null;
      this.countriesMetrics = null;
      try {
        this.countryUrlData = {};
        const paramsCountries = {
          start_time: this.formatDateToISO(this.filters.startDate),
          end_time: this.formatDateToISO(this.filters.endDate),
          desc: this.filters.desc,
        };

        // Make the API request
        const responseCountries = await getCountryMetrics(paramsCountries);
        if (this.currentUserIsStaff) {
          const responseUrls = await getUrlMetrics(paramsUrls);
          this.urlMetrics = responseUrls.data;
        }
        // Assign the fetched data to the component's data property
        this.countriesMetrics = responseCountries.data;
      } catch (err) {
        console.error('Error fetching metrics:', err);
        this.error = 'Failed to fetch metrics.';
        if (err.response) {
          // If the error has a response from the server (e.g., 400, 404, 500)
          this.error =
            err.response.data.message || err.response.statusText || this.error;
        } else if (err.request) {
          // The request was made but no response was received (e.g., network error)
          this.error =
            'No response from server. Check network connection or API URL.';
        } else {
          // Something else happened in setting up the request
          this.error = err.message;
        }
      } finally {
        this.loading = false;
      }
    },
  },
  watch: {
    route() {
      this.showTermsAndConditionsDialog = false;
      this.showPrivacyPolicyDialog = false;
    },
    showPrivacyPolicyDialog(newv) {
      if (newv) {
        window.history.pushState({}, '');
      }
    },
    showTermsAndConditionsDialog(newv) {
      if (newv) {
        window.history.pushState({}, '');
      }
    },
  },
  mounted() {
    this.fetchMetrics();
  },
  computed: {
    route() {
      return this.$route;
    },
    ...mapState(useAuthStore, ['currentUserIsStaff']),
    chartData() {
      if (!this.countriesMetrics?.country_rankings) return null;

      const countries = this.countriesMetrics.country_rankings.map(
        (item) => item.country,
      );
      const visitors = this.countriesMetrics.country_rankings.map(
        (item) => item.unique_visitors,
      );

      return {
        labels: countries,
        datasets: [
          {
            data: visitors,
          },
        ],
      };
    },
    chartOptions() {
      return {
        responsive: true,
      };
    },
  },
};
</script>

<style lang="scss">
.chart-container {
  height: 400px;
  width: 100%;
}
.metrics-dialog {
  max-width: 100% !important;
  width: 100% !important;
  .header {
    position: sticky;
    top: 0;
    z-index: 6;
    width: 100%;
  }
  .graph-and-table {
    flex-direction: row;
  }
}
// sm
@media only screen and (max-width: 599px) {
  .graph-and-table {
    flex-direction: column;
  }
}
</style>
