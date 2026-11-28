export default {
  routes: [
    {
      method: "GET",
      path: "/venues/cities",
      handler: "venue.cities",
      config: { middlewares: ["global::cache-headers"] },
    },
  ],
};
