-- Optional bounded daily in-database content snapshots.
begin;
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('czechly-content-backup-70','19 2 * * *','select czechly_private.snapshot_70();');
commit;
