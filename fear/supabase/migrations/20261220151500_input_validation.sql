alter table public.orders
  add constraint orders_customer_input_lengths
  check (
    char_length(btrim(customer_name)) between 1 and 120
    and char_length(btrim(customer_phone)) between 1 and 40
    and char_length(btrim(delivery_address)) between 1 and 1000
    and char_length(customer_notes) <= 1000
  ) not valid;

alter table public.profiles
  add constraint profiles_input_lengths
  check (
    char_length(email) between 1 and 254
    and char_length(full_name) <= 120
    and (phone is null or char_length(phone) <= 40)
  ) not valid;
