// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CheckIn} from "../src/CheckIn.sol";

contract CheckInTest is Test {
    CheckIn public c;

    address alice = address(0xA11CE);
    uint256 immutable DAY = 1 days;

    function setUp() public {
        c = new CheckIn();
    }

    function test_checkIn_twice_same_day_reverts() public {
        vm.startPrank(alice);

        vm.warp(DAY + 3600); // day 1, non-zero epoch day
        c.checkIn();
        vm.expectRevert(CheckIn.AlreadyCheckedIn.selector);
        c.checkIn();
        vm.stopPrank();
    }

    function test_msg_value_nonzero_reverts() public {
        vm.deal(alice, 1 ether);
        vm.startPrank(alice);

        vm.warp(DAY + 3600);
        vm.expectRevert(CheckIn.ValueNotAccepted.selector);
        c.checkIn{value: 1 wei}();

        vm.stopPrank();
    }

    function test_two_consecutive_days_increases_streak() public {
        vm.startPrank(alice);

        vm.warp(DAY + 7200); // UTC day 1
        c.checkIn();
        assertEq(c.streakLength(alice), 1);

        vm.warp(2 * DAY + 7200); // UTC day 2 — consecutive
        c.checkIn();
        assertEq(c.streakLength(alice), 2);

        vm.stopPrank();
    }

    function test_gap_resets_streak() public {
        vm.startPrank(alice);

        vm.warp(DAY + 7200);
        c.checkIn();
        assertEq(c.streakLength(alice), 1);

        vm.warp(DAY + 4 * DAY + 7200); // skip multiple days — not consecutive
        c.checkIn();
        assertEq(c.streakLength(alice), 1);

        vm.stopPrank();
    }

    function test_emits_checkedIn() public {
        vm.startPrank(alice);

        vm.warp(DAY + 3600);
        uint256 d = block.timestamp / 1 days;

        vm.expectEmit(true, true, true, true);
        emit CheckIn.CheckedIn(alice, d, 1);
        c.checkIn();

        vm.stopPrank();
    }
}
