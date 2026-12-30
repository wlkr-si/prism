export const SOURCE_PATHS = [":/web", ":/values"]
export const SOURCE_COMMIT = ["log", "-1", "--format=%H", "--", ...SOURCE_PATHS]
