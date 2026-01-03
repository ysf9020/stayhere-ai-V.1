import {
  searchHotels as tripadvisorSearchHotels,
  searchFlights as tripadvisorSearchFlights,
  searchRestaurants as tripadvisorSearchRestaurants,
  getHotelDetails as tripadvisorGetHotelDetails,
  getRestaurantDetails as tripadvisorGetRestaurantDetails,
  searchLocationId as tripadvisorSearchLocationId,
  type HotelSearchResult as TripAdvisorHotelSearchResult,
  type FlightSearchResult as TripAdvisorFlightSearchResult,
  type RestaurantSearchResult as TripAdvisorRestaurantSearchResult,
} from './tripadvisor';

import {
  searchHotels as bookingSearchHotels,
  searchFlights as bookingSearchFlights,
  searchDestination as bookingSearchDestination,
  getHotelDetails as bookingGetHotelDetails,
  getHotelPhotos as bookingGetHotelPhotos,
  getHotelReviews as bookingGetHotelReviews,
  getMetaData as bookingGetMetaData,
  type BookingHotelSearchResult,
  type BookingFlightSearchResult,
} from './bookingCom';

export {
  tripadvisorSearchHotels,
  tripadvisorSearchFlights,
  tripadvisorSearchRestaurants,
  tripadvisorGetHotelDetails,
  tripadvisorGetRestaurantDetails,
  tripadvisorSearchLocationId,
  bookingSearchHotels,
  bookingSearchFlights,
  bookingSearchDestination,
  bookingGetHotelDetails,
  bookingGetHotelPhotos,
  bookingGetHotelReviews,
  bookingGetMetaData,
};

export type {
  TripAdvisorHotelSearchResult,
  TripAdvisorFlightSearchResult,
  TripAdvisorRestaurantSearchResult,
  BookingHotelSearchResult,
  BookingFlightSearchResult,
};
