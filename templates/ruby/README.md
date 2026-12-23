# {{name}}

You need Ruby 3.2 or newer. On Windows, use WSL.

## Start it

```sh
bundle install
bin/rails server
```

Open http://localhost:3000. To add an address, add a line in `config/routes.rb`.

Run the tests with `bin/rails test`. Look for common security mistakes with `bin/brakeman`.
