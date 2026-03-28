var express = require("express");
var router = express.Router();
let userController = require("../controllers/users");
const userModel = require("../schemas/users");

router.get("/", async function (req, res) {
  let users = await userController.GetAllUser();
  res.send(users);
});

router.post("/import", async function (req, res) {
  try {
    const ROLE_USER_ID = req.body.roleId;
    const filePath = "./user.xlsx";
    let result = await userController.ImportUser(filePath, ROLE_USER_ID);
    res.send({ message: "Import completed", detail: result });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

router.post("/", async function (req, res) {
  try {
    let newItem = userController.CreateAnUser(
      req.body.username,
      req.body.password,
      req.body.email,
      req.body.role,
      req.body.fullName,
      req.body.avatarUrl,
      req.body.status,
      req.body.loginCount,
    );
    await newItem.save();
    res.send(newItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;
