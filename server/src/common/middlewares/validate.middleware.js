import ApiError from "../utils/apiError.js";

const validate = (DtoClass, source = "body") => {
  return (req, res, next) => {
    const { errors, value } = DtoClass.validate(req[source] ?? {});

    if (errors) {
      return next(new ApiError(400, "Request validation failed", errors));
    }

    req.validated ??= {};
    req.validated[source] = value;

    if (source === "body") req.body = value;
    if (source === "params") Object.assign(req.params, value);

    return next();
  };
};

export default validate;
