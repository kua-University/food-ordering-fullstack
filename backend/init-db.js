const { Pool } = require('pg');

const config = {
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: '1234zedB',
  port: 5432,
};

const pool = new Pool(config);

async function initDatabase() {
  let client;
  try {
    console.log('🔌 Connecting to PostgreSQL...');
    client = await pool.connect();
    
    await client.query('DROP DATABASE IF EXISTS food_db');
    await client.query('CREATE DATABASE food_db');
    console.log('✅ Database food_db created');
    
    client.release();
    
    const dbConfig = {
      user: 'postgres',
      host: 'localhost',
      database: 'food_db',
      password: '1234zedB',
      port: 5432,
    };
    
    const dbPool = new Pool(dbConfig);
    const dbClient = await dbPool.connect();
    
    console.log('📋 Creating tables...');
    
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'customer',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id SERIAL PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        category VARCHAR(100),
        price DECIMAL(10,2) NOT NULL,
        image VARCHAR(50),
        description TEXT,
        rating DECIMAL(3,1) DEFAULT 0,
        available BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        customer_name VARCHAR(100),
        customer_email VARCHAR(100),
        total DECIMAL(10,2) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        payment_method VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
        menu_item_id INTEGER REFERENCES menu_items(id),
        item_name VARCHAR(200),
        quantity INTEGER NOT NULL,
        price DECIMAL(10,2) NOT NULL
      )
    `);
    
    const menuCount = await dbClient.query('SELECT COUNT(*) FROM menu_items');
    
    if (parseInt(menuCount.rows[0].count) === 0) {
      console.log('📊 Inserting sample menu items...');
      
      await dbClient.query(`
        INSERT INTO menu_items (name, category, price, image, description, rating) VALUES
        ('Margherita Pizza', 'Pizza', 12.99, '🍕', 'Fresh mozzarella, tomato sauce, basil', 4.5),
        ('Pepperoni Pizza', 'Pizza', 14.99, '🍕', 'Pepperoni, mozzarella, tomato sauce', 4.7),
        ('Cheeseburger', 'Burgers', 10.99, '🍔', 'Beef patty, cheddar, lettuce, tomato', 4.6),
        ('Chicken Burger', 'Burgers', 11.99, '🍔', 'Grilled chicken, lettuce, mayo', 4.4),
        ('California Roll', 'Sushi', 15.99, '🍣', 'Crab, avocado, cucumber', 4.8),
        ('Spicy Tuna Roll', 'Sushi', 16.99, '🍣', 'Fresh tuna, spicy mayo', 4.9),
        ('Caesar Salad', 'Salads', 8.99, '🥗', 'Romaine, parmesan, croutons', 4.3),
        ('Pad Thai', 'Noodles', 13.99, '🍜', 'Rice noodles, shrimp, peanuts', 4.6),
        ('Ramen', 'Noodles', 12.99, '🍜', 'Pork broth, egg, chashu, nori', 4.7),
        ('Greek Salad', 'Salads', 9.99, '🥗', 'Feta, olives, cucumber, tomato', 4.4)
      `);
      
      console.log('✅ 10 menu items inserted');
    }
    
    console.log('✅ Database initialization complete!');
    dbClient.release();
    await dbPool.end();
    
  } catch (err) {
    console.error('❌ Database Error:', err.message);
  } finally {
    if (client) client.release();
    await pool.end();
    process.exit(0);
  }
}

initDatabase();
