const userModel = require("../schemas/users");
const XLSX = require("xlsx");
const crypto = require("crypto");
const mailHandler = require("../utils/senMailHandler");

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

module.exports = {
  CreateAnUser: function (
    username,
    password,
    email,
    role,
    fullname,
    avatar,
    status,
    logincount,
  ) {
    return new userModel({
      username: username,
      password: password,
      email: email,
      fullName: fullname,
      avatarUrl: avatar,
      status: status,
      role: role,
      loginCount: logincount,
      isDeleted: false,
    });
  },

  FindByUsername: async function (username) {
    return await userModel.findOne({
      username: username,
    });
  },

  FindByEmail: async function (email) {
    return await userModel.findOne({
      email: email,
    });
  },

  GetAllUser: async function () {
    return await userModel
      .find({ isDeleted: false })
      .populate({ path: "role", select: "name" });
  },

  ImportUser: async function (filePath, roleId) {
    try {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
      let results = [];

      for (let row of data) {
        const randomPassword = crypto.randomBytes(8).toString("hex");

        let newUser = new userModel({
          username: row.username,
          password: randomPassword,
          email: row.email,
          role: roleId,
          status: true,
          isDeleted: false,
        });

        await newUser.save();

        const emailContent = `
        <h3>Chào mừng ${row.username}!</h3>
        <p>Mật khẩu của bạn là: <b>${randomPassword}</b></p>
        `;

        let sent = false;
        let retry = 0;

        while (!sent && retry < 3) {
          try {
            await mailHandler.sendMail(
              row.email,
              "Thông tin tài khoản mới",
              emailContent,
            );
            console.log("✅ Đã gửi mail thành công:", row.email);
            sent = true;
          } catch (err) {
            retry++;
            await delay(10000);
          }
        }

        await delay(7000);

        results.push({
          username: row.username,
          email: row.email,
          status: sent ? "Success" : "Fail",
        });
      }
      return results;
    } catch (error) {
      throw error;
    }
  },
};
