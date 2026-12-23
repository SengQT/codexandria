// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "{{name}}",
    targets: [
        .executableTarget(name: "MyApp", path: "MyApp"),
        .testTarget(name: "MyAppTests", dependencies: ["MyApp"], path: "MyAppTests"),
    ]
)
