import { GraphQLError } from "graphql";
import { MiddlewareFn } from "type-graphql";
import { GraphqlContext } from "../graphql/context";

export const IsAuth: MiddlewareFn<GraphqlContext> = async ({ context }, next) => {
  if (!context.user) {
    // #region agent log
    fetch("http://127.0.0.1:7245/ingest/f399ebfe-33b2-45e9-9b1b-cedd6ee4f6da", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location: "auth.middleware:IsAuth",
        message: "unauthenticated",
        data: {},
        timestamp: Date.now(),
        sessionId: "debug-session",
        hypothesisId: "F",
      }),
    }).catch(() => {});
    // #endregion
    throw new GraphQLError("Unauthenticated", {
      extensions: {
        code: "UNAUTHENTICATED",
      },
    });
  }

  return next();
};
