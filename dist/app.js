"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_route_1 = __importDefault(require("./routes/auth.route"));
const post_route_1 = __importDefault(require("./routes/post.route"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
// Routes
app.use("/api/auth", auth_route_1.default);
app.use("/api/posts", post_route_1.default);
// Health check endpoint
app.get("/api/health", (req, res) => {
    res.send("API is running");
});
// Start the server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
