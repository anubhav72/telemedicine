export const logger = (req, res, next) => {
  const start = Date.now();

  // Capture request details
  const { method, originalUrl } = req;
  const ip = req.ip || req.connection.remoteAddress;

  // Run after response is finished
  res.on("finish", () => {
    const duration = Date.now() - start;

    console.log(
      `${method} ${originalUrl} | Status: ${res.statusCode} | ${duration}ms | IP: ${ip}`
    );
  });

  next();
};
