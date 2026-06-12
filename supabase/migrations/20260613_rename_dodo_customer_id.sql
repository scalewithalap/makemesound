-- Rename dodo_customer_id to payment_gateway_customer_id on the profiles table
ALTER TABLE public.profiles RENAME COLUMN dodo_customer_id TO payment_gateway_customer_id;
