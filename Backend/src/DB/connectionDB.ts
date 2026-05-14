import { Sequelize } from "sequelize";

export const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "./database.sqlite",
});

export const checkConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log("success to connect DB");
  } catch (error) {
    console.log("fail to connect DB", error);
  }
};
