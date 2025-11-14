exports.up = function (knex) {
  return knex.schema.createTable('plans', (table) => {
    table.increments('id').primary();
    table.string('name', 60).notNullable();       // e.g. Monthly, Weekly
    table.integer('duration_days').notNullable(); // 30, 7, etc.
    table.decimal('base_price', 10, 2).notNullable();
    table.integer('meal_quota');                  // optional, for future
    table.boolean('is_active').defaultTo(true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('plans');
};
