export function validateRequest(schemas = {}) {
  return (req, res, next) => {
    try {
      req.validated ??= {};

      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.validated.query = schemas.query.parse(req.query);
      }

      return(next);

    } catch (error) {
      return next(error);
    }
  };
}
