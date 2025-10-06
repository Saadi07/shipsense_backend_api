CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;

CREATE OR REPLACE FUNCTION upd_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.update_dt = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TABLE IF EXISTS "public"."sensor_data" CASCADE;
DROP TABLE IF EXISTS "public"."devices" CASCADE;
DROP TABLE IF EXISTS "public"."users" CASCADE;
DROP TABLE IF EXISTS "public"."roles" CASCADE;

CREATE TABLE IF NOT EXISTS "public"."roles" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "title" VARCHAR(255) NOT NULL,
    "active" INT2 NOT NULL DEFAULT 1,
    "create_dt" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "update_dt" TIMESTAMP(6) DEFAULT NULL,
    PRIMARY KEY ("id"),
    UNIQUE("title")
);

CREATE INDEX IF NOT EXISTS roles_id1 ON roles("active");
DROP TRIGGER IF EXISTS set_roles_update_dt ON "public"."roles";
CREATE TRIGGER set_roles_update_dt BEFORE UPDATE ON "public"."roles" 
FOR EACH ROW EXECUTE FUNCTION upd_timestamp();

CREATE TABLE IF NOT EXISTS "public"."users" (
    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
    "role_id" uuid NOT NULL,
    "full_name" varchar(255) DEFAULT NULL,
    "msisdn" varchar(255) DEFAULT NULL,
    "email" varchar(255) NOT NULL,
    "password" varchar(255) NOT NULL,
    "profile_image" varchar(255) DEFAULT NULL,
    "last_signin_dt" timestamp(0) DEFAULT NULL,
    "reset_password_otp" varchar(255) DEFAULT NULL,
    "push_token" varchar(255) DEFAULT NULL,
    "active" int2 NOT NULL DEFAULT 1,
    "create_dt" timestamp(0) DEFAULT CURRENT_TIMESTAMP,
    "update_dt" timestamp(0),
    PRIMARY KEY ("id"),
    UNIQUE ("email"),
    FOREIGN KEY ("role_id") REFERENCES "public"."roles" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS users_id1 ON users("active");
CREATE INDEX IF NOT EXISTS users_id3 ON users("email");
DROP TRIGGER IF EXISTS set_users_update_dt ON "public"."users";
CREATE TRIGGER set_users_update_dt BEFORE UPDATE ON "public"."users" 
FOR EACH ROW EXECUTE FUNCTION upd_timestamp();

CREATE TABLE IF NOT EXISTS "public"."devices" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "device_id" VARCHAR(100) NOT NULL,
    "device_name" VARCHAR(255),
    "manufacturer" VARCHAR(50) NOT NULL DEFAULT 'GPS_TRACKER',
    "model" VARCHAR(100),
    "imei" VARCHAR(20),
    "iccid" VARCHAR(30),
    "firmware_version" VARCHAR(100),
    "device_type" VARCHAR(50), 
    "work_model" INT2, 
    "shipment_name" VARCHAR(255),
    "shipment_number" VARCHAR(100),
    "source" VARCHAR(500),
    "destination" VARCHAR(500),
    "shipment_status" VARCHAR(50) DEFAULT 'CREATED',
    "last_latitude" DECIMAL(10, 8),
    "last_longitude" DECIMAL(11, 8),
    "last_update" TIMESTAMP(6),
    "active" INT2 NOT NULL DEFAULT 1,
    "create_dt" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "update_dt" TIMESTAMP(6) DEFAULT NULL,
    
    PRIMARY KEY ("id"),
    UNIQUE("device_id")
);

CREATE INDEX IF NOT EXISTS devices_id1 ON devices("active");
CREATE INDEX IF NOT EXISTS devices_id3 ON devices("device_id");
CREATE INDEX IF NOT EXISTS devices_id4 ON devices("shipment_number");
CREATE INDEX IF NOT EXISTS devices_geo1 ON devices("last_latitude", "last_longitude");
DROP TRIGGER IF EXISTS set_devices_update_dt ON "public"."devices";
CREATE TRIGGER set_devices_update_dt BEFORE UPDATE ON "public"."devices" 
FOR EACH ROW EXECUTE FUNCTION upd_timestamp();

ALTER TABLE "public"."devices"
ADD COLUMN "mass" NUMERIC(10,2) NOT NULL DEFAULT 1,
ADD COLUMN "mass_unit" VARCHAR(10) NOT NULL DEFAULT 'kg',
ADD COLUMN "force_threshold" NUMERIC(10,2) NOT NULL DEFAULT 100,
ADD COLUMN "force_unit" VARCHAR(10) NOT NULL DEFAULT 'N';

CREATE TABLE IF NOT EXISTS "public"."sensor_data" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "device_id" VARCHAR(100) NOT NULL,
    "terminal_num" VARCHAR(50),
    "hex_msg_id" VARCHAR(10), 
    "msg_flow_id" INT4, 
    "location_type" INT2,
    "acc" INT2,
    "latitude" DECIMAL(10, 8),
    "longitude" DECIMAL(11, 8), 
    "altitude" DECIMAL(8, 2), 
    "speed" DECIMAL(8, 2), 
    "direction" INT4, 
    "gnss_time" TIMESTAMP(0) WITH TIME ZONE, 
    "recv_time" TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    "mileage" DECIMAL(12, 2), 
    "gsm_signal" INT2, 
    "gnss_satellites" INT2,
    "voltage" DECIMAL(5, 3),
    "battery_percentage" INT2, 
    "battery_charge_status" INT2,
    
    "status_operate" INT2,
    "status_confidential" INT2,
    "status_load" INT2,
    "status_oil_circuit" INT2,
    "status_oil_electric" INT2,
    "status_door_lock" INT2,
    "status_normal_data" INT2,
    "status_realtime_data" INT2,
    
    "sensor_data_type" INT2,
    "light_level" INT4,
    "temperature" DECIMAL(5, 2),
    "humidity" DECIMAL(5, 2),
    "accelerometer_x" INT4,
    "accelerometer_y" INT4,
    "accelerometer_z" INT4,
    "light_limit" INT4,
    "temp_max" DECIMAL(5, 2),
    "temp_min" DECIMAL(5, 2),
    "humidity_max" INT2,
    "humidity_min" INT2,
    
    "alarm_type_list" JSONB,
    "lbs_cells" JSONB, 
    "wifi_data" JSONB, 
    "expand_map_raw" JSONB, 
    "reply_msg" VARCHAR(500), 
    
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("id", "recv_time"),
    FOREIGN KEY ("device_id") REFERENCES "public"."devices" ("device_id") 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

SELECT create_hypertable('sensor_data', 'recv_time', 
    chunk_time_interval => INTERVAL '1 day',
    if_not_exists => TRUE
);

CREATE INDEX IF NOT EXISTS sensor_data_device_time ON sensor_data("device_id", "recv_time" DESC);
CREATE INDEX IF NOT EXISTS sensor_data_gnss_time ON sensor_data("gnss_time" DESC);
CREATE INDEX IF NOT EXISTS sensor_data_geo ON sensor_data("latitude", "longitude");
CREATE INDEX IF NOT EXISTS sensor_data_terminal ON sensor_data("terminal_num");
CREATE INDEX IF NOT EXISTS sensor_data_msg_flow ON sensor_data("msg_flow_id");
CREATE INDEX IF NOT EXISTS sensor_data_status ON sensor_data("device_id", "status_operate", "status_realtime_data");

ALTER TABLE sensor_data
ADD COLUMN force_vector_x NUMERIC,
ADD COLUMN force_vector_y NUMERIC,
ADD COLUMN force_vector_z NUMERIC,
ADD COLUMN force_magnitude NUMERIC,
ADD COLUMN force_threshold NUMERIC;

CREATE MATERIALIZED VIEW IF NOT EXISTS sensor_data_hourly
WITH (timescaledb.continuous) AS
SELECT 
    device_id,
    time_bucket('1 hour', recv_time) AS hour_bucket,
    AVG(latitude) as avg_latitude,
    AVG(longitude) as avg_longitude,
    AVG(speed) as avg_speed,
    AVG(temperature) as avg_temperature,
    AVG(humidity) as avg_humidity,
    AVG(battery_percentage) as avg_battery,
    MAX(recv_time) as last_update,
    COUNT(*) as reading_count
FROM sensor_data
GROUP BY device_id, hour_bucket;

ALTER TABLE sensor_data SET (
    timescaledb.compress,
    timescaledb.compress_segmentby = 'device_id'
);

ALTER TABLE sensor_data
RENAME COLUMN gsm_signal TO gsm_value;

ALTER TABLE sensor_data
RENAME COLUMN gnss_satellites TO gnss_value;

SELECT add_compression_policy('sensor_data', INTERVAL '7 days');

SELECT add_retention_policy('sensor_data', INTERVAL '2 year');

CREATE TABLE public.device_alarms (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  sensor_data_id uuid NOT NULL,  
  recv_time timestamptz NOT NULL, 
  device_id varchar(100) NOT NULL, 
  alarm_type varchar(50) NOT NULL,
  details jsonb NOT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT device_alarms_pkey PRIMARY KEY (id),
  CONSTRAINT device_alarms_sensor_data_fkey FOREIGN KEY (sensor_data_id, recv_time)
    REFERENCES public.sensor_data (id, recv_time) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT device_alarms_device_id_fkey FOREIGN KEY (device_id)
    REFERENCES public.devices (device_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX device_alarms_device_time_idx ON public.device_alarms (device_id, recv_time DESC);
CREATE INDEX device_alarms_type_idx ON public.device_alarms (alarm_type);
CREATE INDEX device_alarms_device_type_idx ON public.device_alarms (device_id, alarm_type);

ALTER TABLE public.device_alarms
  ADD COLUMN latitude DECIMAL(10, 8),
  ADD COLUMN longitude DECIMAL(11, 8),
  ADD COLUMN altitude DECIMAL(8, 2);

INSERT INTO "public"."roles"("id", "title", "active")
VALUES (
    'e3bee7ea-24eb-49b1-acdb-1edf33905760',
    'Super Admin',
    1
) ON CONFLICT ("title") DO NOTHING;

INSERT INTO "public"."users"(
    "id",
    "role_id",
    "full_name",
    "email",
    "password",
    "msisdn",
    "active"
)
VALUES (
    '87427c32-573a-4447-96bd-e8a7aef18480',
    'e3bee7ea-24eb-49b1-acdb-1edf33905760',
    'Super Admin',
    'superadmin@gmail.com',
    '$2b$10$QciDo3XuKmzrYUXTCiNNiuFC4AWuWmNBoKhUGYMrJrP78tJtJksUi',
    '923105499567',
    1
) ON CONFLICT ("id") DO NOTHING;

INSERT INTO "public"."devices"(
    "device_id", 
    "device_name", 
    "manufacturer", 
    "model", 
    "imei", 
    "iccid",
    "firmware_version",
    "device_type",
    "work_model",
    "last_latitude",
    "last_longitude",
    "last_update"
)
VALUES 
(
    '413052175592',
    'GPS Tracker 413052175592',
    'AOVX',
    'GL100-LA',
    '0865413052175592',
    '8933340790100336089f',
    'AOVX_GL100-LA_H2.0_EG915ULAABR03A02M08_V2.0.9:v10',
    'GL100-LA',
    2,
    51.274586,
    -0.37102999999999997,
    '2025-08-15T16:23:07.148604+00:00'
) 
ON CONFLICT ("device_id") DO NOTHING;

INSERT INTO "public"."sensor_data"(
    "device_id",
    "terminal_num",
    "hex_msg_id",
    "msg_flow_id",
    "location_type",
    "acc",
    "latitude",
    "longitude",
    "altitude",
    "speed",
    "direction",
    "gnss_time",
    "recv_time",
    "mileage",
    "gsm_value",
    "gnss_value",
    "voltage",
    "battery_percentage",
    "battery_charge_status",
    "status_operate",
    "status_confidential",
    "status_load",
    "status_oil_circuit",
    "status_oil_electric",
    "status_door_lock",
    "status_normal_data",
    "status_realtime_data",
    "sensor_data_type",
    "light_level",
    "temperature",
    "humidity",
    "accelerometer_x",
    "accelerometer_y",
    "accelerometer_z",
    "light_limit",
    "temp_max",
    "temp_min",
    "humidity_max",
    "humidity_min",
    "alarm_type_list",
    "lbs_cells",
    "wifi_data",
    "expand_map_raw",
    "reply_msg"
)
VALUES 
(
    '413052175592',
    '413052175592',
    '0200',
    12,
    1,
    0,
    51.274586,
    -0.37102999999999997,
    91.0,
    0.0,
    60,
    '2025-08-09T03:08:04+00:00',
    '2025-08-15T16:23:07.148604+00:00',
    0.0,
    18,
    5,
    4.139,
    99,
    2,
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 2845, 30.7, 37.1, 8, 40, 0, 1500, 40.0, 0.0, 50, 10, 
    '[]'::jsonb,
    '["234,10,21481,20169,-78", "234,10,22114,22132,-48", "234,10,22114,36786,-48", "234,10,21481,38571,-48", "234,10,22114,21550,-48"]'::jsonb,
    '[{"mac": "7a:6c:9a:9c:72:04", "rssi": -51}, {"mac": "7a:6c:9a:9c:72:07", "rssi": -52}, {"mac": "ec:6c:9a:9c:72:03", "rssi": -52}, {"mac": "a8:29:48:11:5e:0c", "rssi": -80}, {"mac": "9c:31:c3:8e:fa:82", "rssi": -81}]'::jsonb,
    '{"software_version": "AOVX_GL100-LA_H2.0_EG915ULAABR03A02M08_V2.0.9:v10", "battery_charge": 2, "device": {"work_model": 2, "imei": "0865413052175592", "iccid": "8933340790100336089f", "device_type": "GL100-LA"}}'::jsonb,
    '7e80010005413052175592000c000c020000757e'
)
ON CONFLICT DO NOTHING;
