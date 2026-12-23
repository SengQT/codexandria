@test "a missing folder is an error" {
  run ./bin/mytool /no/such/folder
  [ "$status" -eq 1 ]
}
