-- CreateTable
CREATE TABLE "sky_objects" (
    "id" SERIAL NOT NULL,
    "slug" TEXT,
    "kind" TEXT NOT NULL,
    "name_it" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "names" TEXT[],
    "ra" DOUBLE PRECISION NOT NULL,
    "dec" DOUBLE PRECISION NOT NULL,
    "mag" DOUBLE PRECISION,
    "abs_mag" DOUBLE PRECISION,
    "dist_ly" DOUBLE PRECISION,
    "spec" TEXT,
    "radio" TEXT NOT NULL DEFAULT 'none',
    "flux_jy" DOUBLE PRECISION,
    "desc_it" TEXT NOT NULL DEFAULT '',
    "desc_en" TEXT NOT NULL DEFAULT '',
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sky_objects_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sky_objects_slug_key" ON "sky_objects"("slug");
