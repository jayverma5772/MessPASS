exports.up = function (knex) {
  return knex.schema.createTable('students', (table) => {
    table.increments('id').primary();
    table.string('full_name', 120).notNullable();
    table.string('phone', 20).unique().notNullable();
    table.string('alt_phone', 20);
    table.string('email', 120);
    table.text('address');
    table.string('guardian_name', 120);
    table.string('status', 20).defaultTo('active');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('students');
};
