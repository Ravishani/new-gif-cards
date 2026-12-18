
const express = require("express");
const router = express.Router();

const woohooController = require("../controllers/woohooController");

router.post(
    "/balance",
    woohooController.checkBalance.bind(woohooController)
);

module.exports = router;
