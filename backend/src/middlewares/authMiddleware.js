const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
	const authHeader = req.headers["authorization"];
	if (!authHeader) {
		return res.status(401).json({ message: "No token provided" });
	}

	const token = authHeader.split(" ")[1]; // "Bearer <token>"
	if (!token) {
		return res.status(401).json({ message: "Malformed token" });
	}

	// Verify the token
	jwt.verify(token, process.env.JWT_SECRET || "devSecret", (err, decoded) => {
		if (err) {
			return res.status(401).json({ message: "Invalid token" });
		}
		req.user = decoded; // { userId, role, iat, exp }
		next();
	});
}

function managerOnly(req, res, next) {
	if (req.user.role !== "manager") {
		return res.status(403).json({ message: "Forbidden: manager only" });
	}
	next();
}

// Allow managers to act on any resource, but restrict clients to their own
// record (matched against the :id route param). Use on routes that both
// managers and the owning client legitimately call (e.g. profile view/edit).
function selfOrManager(req, res, next) {
	const isManager = req.user.role === "manager";
	const isSelf = String(req.user.userId) === String(req.params.id);
	if (!isManager && !isSelf) {
		return res.status(403).json({ message: "Forbidden" });
	}
	next();
}

module.exports = { authMiddleware, managerOnly, selfOrManager };
