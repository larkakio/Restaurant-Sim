// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title Daily diner check-in on Base — used for Neon Line Diner onboarding ritual.
contract CheckIn {
    /// @notice UTC calendar days since UNIX epoch (`block.timestamp / 86_400`).
    mapping(address account => uint256 day) public lastCheckInDay;

    mapping(address account => uint256 streak) public streakLength;

    event CheckedIn(address indexed user, uint256 indexed calendarDay, uint256 streak);

    error AlreadyCheckedIn();
    error ValueNotAccepted();

    /// @notice Epoch days from `block.timestamp` (Unix time, UTC-based).
    function currentCalendarDay() public view returns (uint256) {
        return block.timestamp / 1 days;
    }

    function checkIn() external payable {
        if (msg.value != 0) revert ValueNotAccepted();

        uint256 day = currentCalendarDay();
        uint256 lastDay = lastCheckInDay[msg.sender];

        if (lastDay >= day) revert AlreadyCheckedIn();

        uint256 nextStreak;

        if (lastDay == 0) {
            nextStreak = 1;
        } else if (lastDay == day - 1) {
            unchecked {
                nextStreak = streakLength[msg.sender] + 1;
            }
        } else {
            nextStreak = 1;
        }

        streakLength[msg.sender] = nextStreak;
        lastCheckInDay[msg.sender] = day;

        emit CheckedIn(msg.sender, day, nextStreak);
    }
}
