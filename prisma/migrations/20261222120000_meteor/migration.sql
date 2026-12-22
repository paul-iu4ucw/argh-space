-- CreateTable
CREATE TABLE "meteor_stations" (
    "id" SERIAL NOT NULL,
    "station_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "lat" DOUBLE PRECISION,
    "lon" DOUBLE PRECISION,
    "alt_m" DOUBLE PRECISION,
    "api_key_hash" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "approved" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_seen_at" TIMESTAMP(3),
    "status" JSONB,
    "status_at" TIMESTAMP(3),

    CONSTRAINT "meteor_stations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meteor_events" (
    "id" SERIAL NOT NULL,
    "station_id" INTEGER NOT NULL,
    "event_id" INTEGER NOT NULL,
    "cls" TEXT NOT NULL,
    "ts_start" TIMESTAMP(3) NOT NULL,
    "duration" DOUBLE PRECISION,
    "peak_snr" DOUBLE PRECISION,
    "energy" DOUBLE PRECISION,
    "doppler_peak" DOUBLE PRECISION,
    "doppler_drift" DOUBLE PRECISION,
    "doppler_span" DOUBLE PRECISION,
    "width" DOUBLE PRECISION,
    "rise" DOUBLE PRECISION,
    "tau" DOUBLE PRECISION,
    "plateau" DOUBLE PRECISION,
    "decay_r2" DOUBLE PRECISION,
    "fading" INTEGER,
    "q" DOUBLE PRECISION,
    "mag" DOUBLE PRECISION,
    "mass_g" DOUBLE PRECISION,
    "diam_mm" DOUBLE PRECISION,
    "v_assumed" DOUBLE PRECISION,
    "shower" TEXT,
    "received_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "detail" JSONB,

    CONSTRAINT "meteor_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meteor_hourly" (
    "station_id" INTEGER NOT NULL,
    "hour" TIMESTAMP(3) NOT NULL,
    "cls" TEXT NOT NULL,
    "n" INTEGER NOT NULL,

    CONSTRAINT "meteor_hourly_pkey" PRIMARY KEY ("station_id","hour","cls")
);

-- CreateTable
CREATE TABLE "meteor_samples" (
    "station_id" INTEGER NOT NULL,
    "t" TIMESTAMP(3) NOT NULL,
    "noise_db" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "meteor_samples_pkey" PRIMARY KEY ("station_id","t")
);

-- CreateIndex
CREATE UNIQUE INDEX "meteor_stations_station_id_key" ON "meteor_stations"("station_id");
CREATE UNIQUE INDEX "meteor_stations_api_key_hash_key" ON "meteor_stations"("api_key_hash");
CREATE UNIQUE INDEX "meteor_events_station_id_event_id_key" ON "meteor_events"("station_id", "event_id");
CREATE INDEX "meteor_events_station_id_ts_start_idx" ON "meteor_events"("station_id", "ts_start");
CREATE INDEX "meteor_events_station_id_cls_ts_start_idx" ON "meteor_events"("station_id", "cls", "ts_start");

-- AddForeignKey
ALTER TABLE "meteor_events" ADD CONSTRAINT "meteor_events_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "meteor_stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "meteor_hourly" ADD CONSTRAINT "meteor_hourly_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "meteor_stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "meteor_samples" ADD CONSTRAINT "meteor_samples_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "meteor_stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
