exports.up = function (knex) {
  return knex.schema.createTable('subscriptions', (table) => {
    table.increments('id').primary();
    table.integer('student_id').unsigned().notNullable()
      .references('id').inTable('students').onDelete('CASCADE');
    table.integer('plan_id').unsigned().notNullable()
      .references('id').inTable('plans').onDelete('CASCADE');
    table.date('start_date').notNullable();
    table.date('end_date').notNullable();
    table.string('status', 20).defaultTo('active'); // active/expired/cancelled
    table.text('notes');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('subscriptions');
};
