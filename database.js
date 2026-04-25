import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("little_lemon");

const ensureMenuTable = async () => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS menu (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price NUMERIC NOT NULL,
      description TEXT NOT NULL,
      image TEXT NOT NULL,
      category TEXT NOT NULL
    );
  `);
};

const selectAllMenu = async () => {
  try {
    await ensureMenuTable();
    return await db.getAllAsync("select * from menu");
  } catch (error) {
    console.error("ERROR GETTING MENU", error);
    throw error;
  }
};

const getDataFromApiAsync = async () => {
  try {
    const response = await fetch(
      "https://raw.githubusercontent.com/Meta-Mobile-Developer-PC/Working-With-Data-API/main/capstone.json"
    );
    const json = await response.json();
    return json.menu;
  } catch (error) {
    console.error(error);
  }
};

const insertDish = async (dishName, description, price, photoUri, category) => {
  try {
    await ensureMenuTable();
    await db.runAsync(
      "insert into menu (name,price,description,image,category) values (?,?,?,?,?)",
      [dishName, price, description, photoUri, category]
    );
  } catch (error) {
    console.error("ERROR INSERTING DISH", error);
    throw error;
  }
};

const resetDatabase = async () => {
  try {
    await db.execAsync("DROP TABLE IF EXISTS menu");
  } catch (error) {
    console.error("Error Reseting database", error);
    throw error;
  }
};

const checkMenuTableAndPopulateData = async () => {
  const dbMenu = await selectAllMenu();
  if (dbMenu?.length) return dbMenu;
  const menuItemsFromApi = await getDataFromApiAsync();

  const formattedItemsFromApi = menuItemsFromApi.map((item) => ({
    ...item,
    image: `https://github.com/Meta-Mobile-Developer-PC/Working-With-Data-API/blob/main/images/${item.image}?raw=true`,
  }));
  for (const item of formattedItemsFromApi) {
    await insertDish(
      item.name,
      item.description,
      item.price,
      item.image,
      item.category
    );
  }
  const menuItems = await selectAllMenu();
  return menuItems;
};

const filterMenuItems = async (categories, searchInput) => {
  try {
    await ensureMenuTable();
    const queryArray = [];
    if (searchInput.length) {
      queryArray.push(`LOWER(name) LIKE '%${searchInput.toLowerCase()}%'`);
    }
    if (categories.length) {
      for (const catagory of categories) {
        queryArray.push(`category='${catagory.toLowerCase()}'`);
      }
    }
    const queryString = queryArray.length
      ? "where " + queryArray.join(" AND ")
      : "";
    const finalQuery = `select * from menu ${queryString};`;
    return await db.getAllAsync(finalQuery);
  } catch (error) {
    console.error("Error filtering menu items", error);
    throw error;
  }
};

export {
  filterMenuItems,
  selectAllMenu,
  insertDish,
  checkMenuTableAndPopulateData,
  getDataFromApiAsync,
  resetDatabase,
};
