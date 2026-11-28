// Loaded before event.ts (alphabetical order) so "/events/upcoming" is not captured by "/events/:id".
export default {
  routes: [
    {
      method: "GET",
      path: "/events/upcoming",
      handler: "event.upcoming",
      config: { middlewares: ["global::cache-headers"] },
    },
  ],
};
