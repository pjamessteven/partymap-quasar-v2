<template>
  <div
    class="mini-map"
    :class="{
      'nearby-map-overlay-mobile': mainStore.sidebarPanel === 'nearby',
      'map-overlay-mobile-minimized': mainStore.sidebarMinimized,
      'transport-map': mapStore.mapStyle !== 'satellite',
    }"
  >
    <UseDevicePixelRatio v-slot="{ pixelRatio: { pixelRatio } }">
      <mgl-map
        :pixel-ratio="pixelRatio"
        :map-style="currentMapStyleUrl"
        :trackResize="true"
        :fadeDuration="300"
        :validateStyle="false"
        @map:load="mapLoaded"
        :zoom="zoom"
        :hash="false"
        :attribution-control="false"
      >
        <mgl-geo-json-source
          source-id="points"
          :data="mappedPoints"
          :cluster="true"
          :clusterRadius="60"
        >
          <!-- Cluster count labels -->
          <mgl-symbol-layer
            layer-id="clusters"
            :filter="['has', 'point_count']"
            :layout="clusterCountLayout"
            :paint="computedPaintStyle"
          />

          <!-- Unclustered points -->
          <mgl-symbol-layer
            layer-id="unclustered-points"
            :filter="['!', ['has', 'point_count']]"
            :layout="unclusteredPointLayout"
            :paint="computedPaintStyle"
          />
        </mgl-geo-json-source>
      </mgl-map>
    </UseDevicePixelRatio>
    <transition
      appear
      enter-active-class="animated fadeIn"
      leave-active-class="animated fadeOut"
    >
      <div class="markers-loading-overlay" v-if="loadingPoints"></div>
    </transition>
    <transition
      appear
      enter-active-class="animated fadeIn"
      leave-active-class="animated fadeOut"
    >
      <div class="event-page-overlay" v-if="$route.name === 'EventPage'"></div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { useMapStore } from 'src/stores/map';
import { useMainStore } from 'src/stores/main';
import { useQueryStore } from 'src/stores/query';
import { UseDevicePixelRatio } from '@vueuse/components';
import {
  MglMap,
  MglGeoJsonSource,
  MglSymbolLayer,
  useMap,
} from '@indoorequal/vue-maplibre-gl';
import { onMounted, watch, nextTick, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { debounce } from 'lodash';
import type {
  LngLat,
  LngLatLike,
  Map,
  MapLayerMouseEvent,
  PaddingOptions,
} from 'maplibre-gl';

import { storeToRefs } from 'pinia';
import { Dark } from 'quasar';

import { useDevicePixelRatio } from '@vueuse/core';
import { useI18n } from 'vue-i18n';

import markerImage from '/src/assets/marker-dark-shadow.webp';
import clusterMarkerImage from '/src/assets/marker-dark-shadow-cluster7.webp';
import { FeatureCollection, Geometry } from 'geojson';

const { t } = useI18n();

const mapStore = useMapStore();

const { currentMapStyleUrl, mapStyle } = storeToRefs(mapStore);

const { pixelRatio } = useDevicePixelRatio();

const $route = useRoute();

const zoom = ref(2.5);

const mainStore = useMainStore();

const queryStore = useQueryStore();

const {
  points,
  loadingPoints,

  controlDateRange,
  controlDuration,
  controlSize,
  controlArtist,
  controlTag,
  controlEmptyLineup,
  controlDateUnconfirmed,
} = storeToRefs(queryStore);

const map = useMap();

const delayedRouteName = ref();

const mappedPoints = computed<FeatureCollection<Geometry>>(() => ({
  type: 'FeatureCollection',
  features: points.value.map((x: any) => ({
    // TODO update type
    type: 'Feature',
    properties: {
      ...x,
      label:
        x.events.length > 1
          ? x.name + ' (' + x.events.length + ' ' + t('general.events') + ')'
          : x.events[0].name,
    },
    geometry: {
      type: 'Point',
      coordinates: [x.lng, x.lat], // geojson [lng, lat] format.. wtf.
    },
  })),
}));

const updateMarkers = () => {
  const source = map.map?.getSource('points') as maplibregl.GeoJSONSource;
  source?.setData(mappedPoints.value);
};

const flyTo = ({
  center,
  zoom = 9,
  padding,
}: {
  center: LngLatLike;
  zoom?: number;
  padding?: PaddingOptions;
}) => {
  map.map?.flyTo({
    center,
    zoom,
    padding: { top: 0, bottom: 0, left: 0, right: 0 },
    speed: 2.4,
  });
};

const updateLocationMarker = (userLocation: LngLat) => {
  const userLocationData: FeatureCollection<Geometry> = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: [],
        geometry: {
          type: 'Point',
          coordinates: [userLocation.lng, userLocation.lat],
        },
      },
    ],
  };

  const existingSource = map.map?.getSource(
    'userLocation',
  ) as maplibregl.GeoJSONSource;

  if (existingSource) {
    existingSource.setData(userLocationData);
  } else {
    map.map?.addSource('userLocation', {
      type: 'geojson',
      data: userLocationData,
    });
    map.map?.addLayer({
      id: 'userLocation',
      type: 'symbol',
      source: 'userLocation',
      layout: {
        'icon-image': 'pulsing-dot',
        'icon-ignore-placement': true,
      },
    });
  }
};

onMounted(async () => {
  if (queryStore.points.length === 0) queryStore.loadPoints();

  if (map.map) {
    const defaultLocation = { lat: -41.2865, lng: 174.7762 }; // wellington, nz

    flyTo({
      center: mainStore.userLocation || defaultLocation,
      zoom: 9,
    });

    let marker;
    let clusterMarker;

    marker = await map.map.loadImage(markerImage);
    clusterMarker = await map.map.loadImage(clusterMarkerImage);

    if (marker)
      map.map?.addImage('marker-dark', marker.data, {
        pixelRatio: 5,
        content: [16, 16, 50, 50], // place text over left half of image, avoiding the 16px border
      });

    if (clusterMarker)
      map.map?.addImage('cluster-marker', clusterMarker.data, {
        pixelRatio: 5,
        content: [16, 16, 50, 50], // place text over left half of image, avoiding the 16px border
      });

    map.map?.addImage('pulsing-dot', pulsingDot, { pixelRatio: 2 });

    mapStore.map = map.map;
  }
});

watch(
  () => mainStore.userLocation,
  (newv: LngLat | null) => {
    if (newv) {
      flyTo({
        center: newv,
        zoom: 9,
      });
      if (mainStore.fineLocation) updateLocationMarker(newv);
    }
  },
);

watch(
  [
    controlDateRange,
    controlDuration,
    controlSize,
    controlArtist,
    controlTag,
    controlEmptyLineup,
    controlDateUnconfirmed,
  ],
  () => {
    debouncedClearMarkersAndLoadPoints();
  },
  { deep: true },
);

const mapLoaded = (event) => {
  // set tilesize of satellite layer for 2x screens
  const landsat = map.map?.getSource('landsat');
  if (landsat && landsat.type === 'raster') {
    landsat.tileSize = pixelRatio.value >= 1.5 ? 128 : 168;

    // Force a re-render of the map
    if (map.map?.style.sourceCaches['landsat']) {
      map.map?.style.sourceCaches['landsat']?.clearTiles();
      map.map?.style.sourceCaches['landsat']?.update(map.map?.transform);
    }
    map.map?.triggerRepaint();
  }

  // sometimes the marker data source needs to be manually set..
  // hack for weird inconsisent behavior that I can't work out
  setTimeout(() => {
    updateMarkers();
  }, 1000);
};

const debouncedClearMarkersAndLoadPoints = debounce(
  async () => {
    points.value = [];
    queryStore.loadingPoints = true;
    queryStore.loadPoints();
  },
  300,
  { leading: false, trailing: true },
);

watch(
  () => mainStore.currentLocation,
  (newv: LngLatLike | null) => {
    if (newv && mainStore.currentLocationFromSearch) {
      flyTo({ center: newv });
    }
  },
);

const pulsingDotSize = 86;
const pulsingDot = {
  width: pulsingDotSize,
  height: pulsingDotSize,
  data: new Uint8Array(pulsingDotSize * pulsingDotSize * 4),

  // get rendering context for the map canvas when layer is added to the map
  onAdd() {
    const canvas = document.createElement('canvas');
    canvas.width = this.width;
    canvas.height = this.height;
    this.context = canvas.getContext('2d');
  },

  // called once before every frame where the icon will be used
  render() {
    const duration = 2000;
    const t = (performance.now() % duration) / duration;

    const radius = (pulsingDotSize / 2) * 0.3;
    const outerRadius = (pulsingDotSize / 2) * 0.7 * t + radius;
    const context = this.context;

    // draw outer circle
    context.clearRect(0, 0, this.width, this.height);
    context.beginPath();
    context.arc(this.width / 2, this.height / 2, outerRadius, 0, Math.PI * 2);
    context.fillStyle = `rgba(0, 100, 255,${1 - t})`;
    context.fill();

    // draw inner circle
    context.beginPath();
    context.arc(this.width / 2, this.height / 2, radius, 0, Math.PI * 2);
    context.fillStyle = 'rgba(0, 100, 255, 1)';
    context.strokeStyle = 'white';
    context.lineWidth = 2 + 4 * (1 - t);
    context.fill();
    context.stroke();

    // update this image's data with data from the canvas
    this.data = context.getImageData(0, 0, this.width, this.height).data;

    // continuously repaint the map, resulting in the smooth animation of the dot
    map.map?.triggerRepaint();

    // return `true` to let the map know that the image was updated
    return true;
  },
};

const computedPaintStyle = computed(() => {
  if (mapStyle.value === 'satellite') {
    return lightLabelPaint;
  } else if (mapStyle.value === 'classic') {
    return darkLabelPaint;
  } else if (Dark.isActive) {
    return lightLabelPaint;
  } else {
    return darkLabelPaint;
  }
});
const lightLabelPaint = {
  'text-color': '#FFFFFF',
  'icon-halo-color': 'rgba(0, 0, 0, 1)',
  'icon-halo-width': 2,
  'icon-halo-blur': 0,
  'text-halo-color': '#000000',
  'text-halo-width': 1,
  'text-halo-blur': 1,
};

const darkLabelPaint = {
  'text-color': '#000000',
  'icon-halo-color': 'rgba(0, 0, 0, 1)',
  'icon-halo-width': 2,
  'icon-halo-blur': 0,
  'text-halo-color': '#FFFFFF',
  'text-halo-width': 1,
  'text-halo-blur': 1,
};

const unclusteredPointLayout = {
  'text-size': [
    'interpolate',
    ['exponential', 1.5], // You can adjust the base of the exponential function
    ['zoom'],
    1,
    12, // At zoom level 10
    4,
    13, // At zoom level 10
    5,
    13, // At zoom level 8
    8,
    13, // At zoom level 20
  ],
  'text-field': '{label}',
  'text-font': ['Metropolis Regular'],
  'text-offset': [0, 2], // Offset text below the icon
  'text-allow-overlap': false,
  // 'text-ignore-placement': false,
  'text-anchor': 'top',
  'text-optional': true,
  //'icon-ignore-placement': true,
  'icon-allow-overlap': false,
  'text-allow-overlap': true,
  'text-ignore-placement': true,
  'symbol-avoid-edges': false,
  'icon-image': 'marker-dark',
  'icon-size': [
    'interpolate',
    ['exponential', 1.5], // You can adjust the base of the exponential function
    ['zoom'],
    1,
    0.7, // At zoom level 10
    6,
    0.7, // At zoom level 8
    20,
    1.2, // At zoom level 20
  ],
  /*
  'icon-size': [
    'interpolate',
    ['exponential', 1.5], // You can adjust the base of the exponential function
    ['zoom'],
    1,
    0.2, // At zoom level 10
    6,
    0.8, // At zoom level 8
    20,
    1, // At zoom level 20
  ],
  */
};

const clusterCountLayout = {
  ...unclusteredPointLayout,
  'text-field': '{point_count_abbreviated} ' + t('general.events'),
  'text-allow-overlap': true,
  'text-ignore-placement': true,
  'symbol-avoid-edges': false,
  /*
  'text-font': ['Metropolis Bold'],
  'text-size': 15,
  'text-offset': [0, 0.25], // Offset text below the icon
  */
  'icon-image': 'cluster-marker',
  /*
  'icon-size': [
    'interpolate',
    ['exponential', 1.5], // You can adjust the base of the exponential function
    ['zoom'],
    1,
    1, // At zoom level 10
    6,
    1, // At zoom level 8
    20,
    1.2, // At zoom level 20
  ],
  */
  //'text-offset': [0, 2.5], // Offset text below the icon

  //'icon-allow-overlap': true,
};
</script>

<style lang="scss">
@import 'maplibre-gl/dist/maplibre-gl.css';
</style>

<style lang="scss" scoped>
.body--dark {
}

.body--light {
  &:before {
  }
}

.mini-map {
  width: 100%;
  height: 100%;
  pointer-events: none;
  :deep(.maplibregl-map) {
    height: 100%;
    width: 100%;
    z-index: 0;
    canvas {
      background: black;
      //background: linear-gradient(to bottom, #6c5ce7, #74b9ff, #81ecec);
      height: 1;
    }
    &:before {
      position: absolute;
      content: '';
      width: 100%;
      height: 100%;
      z-index: 1;
      pointer-events: none;
      background: linear-gradient(
        rgba(0, 0, 0, 0),
        rgba(0, 0, 0, 0.1) 148px,
        transparent 200px,
        transparent calc(100% - 200px),
        rgba(0, 0, 0, 0.8) 100%
      );
    }
  }
  &.transport-map {
    :deep(.maplibregl-map) {
      &:before {
        opacity: 0.5;
      }
    }
  }

  .markers-loading-overlay {
    background-color: rgba(0, 0, 0, 0.8);
    position: absolute;
    z-index: 1000;
    height: 100%;
    width: 100%;
  }
}
</style>
