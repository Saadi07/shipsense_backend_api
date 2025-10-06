CREATE OR REPLACE FUNCTION upd_timestamp() RETURNS TRIGGER 
LANGUAGE plpgsql
AS
$$
BEGIN
    IF (NEW IS DISTINCT FROM OLD) THEN
        IF NEW.update_dt IS NULL THEN
            NEW.update_dt = CURRENT_TIMESTAMP;
        END IF;
        RETURN NEW;
    END IF;
    RETURN OLD;
END;
$$;
