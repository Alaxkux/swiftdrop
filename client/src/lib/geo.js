// File: client/src/lib/geo.js
// Asking the browser where the rider is.

// How long a shared location counts as "fresh". Keep this in step with the server's
// maxLocationAgeMinutes (server/src/config/assignment.js), which decides who gets offered jobs.
export const LOCATION_FRESH_MINUTES = 10;

// Wraps the browser's callback-style location request in a promise
export function getBrowserPosition() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("This browser can't share your location."));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true, // ask for GPS-level accuracy where available
      timeout: 10000, // give up after 10 seconds
      maximumAge: 0 // never reuse an old reading
    });
  });
}

// Turns any location-related error into a sentence a person can act on
export function describeLocationError(error) {
  // Errors from our own server already carry a friendly message
  if (error?.name === "ApiError") return error.message;

  switch (error?.code) {
    case 1:
      return "Location permission was denied. Allow it in your browser's site settings, or enter coordinates below.";
    case 2:
      return "Your location couldn't be determined right now. Try again, or enter coordinates below.";
    case 3:
      return "Finding your location took too long. Try again, or enter coordinates below.";
    default:
      return error?.message ?? "Something went wrong while sharing your location.";
  }
}