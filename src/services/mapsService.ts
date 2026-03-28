// Google Maps Platform - REST API Service
// Uses Geocoding API and Places Nearby API via fetch (no SDK bundled).

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

export interface GeoLocation {
  lat: number;
  lng: number;
}

export interface AddressResult {
  formattedAddress: string;
  city: string;
  state: string;
  pincode: string;
}

export interface NearbyPlace {
  name: string;
  address: string;
  distance?: string;
  placeId: string;
}

/**
 * Prompts the browser for the user's GPS coordinates.
 */
export const getUserLocation = (): Promise<GeoLocation> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(new Error(`Location error: ${err.message}`)),
      { timeout: 10000 }
    );
  });
};

/**
 * Converts GPS coordinates to a human-readable address using the Geocoding REST API.
 */
export const getAddressFromCoords = async (lat: number, lng: number): Promise<AddressResult> => {
  if (!MAPS_API_KEY) {
    console.warn('Missing Maps API Key. Returning mock address.');
    return {
      formattedAddress: '123 Demo Street, Bengaluru, Karnataka 560001',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560001',
    };
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${MAPS_API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.status !== 'OK' || !data.results.length) {
      throw new Error(`Geocoding failed with status: ${data.status}`);
    }

    const result = data.results[0];
    const components = result.address_components;

    const getComponent = (type: string) =>
      components.find((c: any) => c.types.includes(type))?.long_name || '';

    return {
      formattedAddress: result.formatted_address,
      city: getComponent('locality') || getComponent('administrative_area_level_2'),
      state: getComponent('administrative_area_level_1'),
      pincode: getComponent('postal_code'),
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    return {
      formattedAddress: 'Unable to resolve address',
      city: '',
      state: '',
      pincode: '',
    };
  }
};

/**
 * Finds the nearest bank branches using the Google Places Nearby Search REST API.
 */
export const getNearestBanks = async (lat: number, lng: number): Promise<NearbyPlace[]> => {
  if (!MAPS_API_KEY) {
    console.warn('Missing Maps API Key. Returning mock banks.');
    return [
      { name: 'State Bank of India', address: '12 MG Road, Bengaluru', placeId: 'mock-1' },
      { name: 'HDFC Bank', address: '45 Brigade Road, Bengaluru', placeId: 'mock-2' },
    ];
  }

  try {
    // Using the Places Nearby Search endpoint
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=2000&type=bank&key=${MAPS_API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.status !== 'OK') throw new Error(`Places API failed: ${data.status}`);

    return data.results.slice(0, 3).map((place: any) => ({
      name: place.name,
      address: place.vicinity,
      placeId: place.place_id,
    }));
  } catch (error) {
    console.error('Places Nearby error:', error);
    return [];
  }
};
