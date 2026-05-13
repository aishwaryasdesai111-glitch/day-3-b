// app.js

let account = null;

let previousBalance = 0;

const connectBtn =
    document.getElementById("connectBtn");

const sendBtn =
    document.getElementById("sendBtn");

const accountBox =
    document.getElementById("accountBox");

const balanceBox =
    document.getElementById("balanceBox");

const statusBox =
    document.getElementById("status");

const receivedBox =
    document.getElementById("receivedBox");

const historyList =
    document.getElementById("historyList");


// Add Transaction History
function addHistory(type, amount) {

    const div =
        document.createElement("div");

    div.className = "tx";

    const time =
        new Date().toLocaleTimeString();

    div.innerHTML =

        "<b>" + type + "</b><br>" +

        "Amount: " + amount + " ETH<br>" +

        "Time: " + time;

    historyList.prepend(div);
}


// Update Status
function updateStatus(message, type="") {

    statusBox.innerHTML = message;

    statusBox.className =
        "box " + type;
}


// Connect MetaMask
async function connectMetaMask() {

    if (!window.ethereum) {

        alert("Install MetaMask");

        return;
    }

    try {

        const accounts =
            await ethereum.request({

                method:
                "eth_requestAccounts"
            });

        account = accounts[0];

        accountBox.innerHTML =

            "Connected Wallet:<br><br>" +

            account;

        accountBox.className =
            "box success";

        await updateBalance();

    } catch (error) {

        console.log(error);

        updateStatus(
            "Connection Failed",
            "error"
        );
    }
}


// Connect Button
connectBtn.onclick = async () => {

    await connectMetaMask();
};


// Update Balance
async function updateBalance() {

    if (!account) return;

    try {

        const balanceWei =
            await ethereum.request({

                method:
                "eth_getBalance",

                params:
                [account, "latest"]
            });

        const currentBalance =

            parseInt(balanceWei, 16)
            / 1e18;

        balanceBox.innerHTML =

            "Current Balance:<br><br>" +

            currentBalance.toFixed(4) +

            " ETH";

        balanceBox.className =
            "box info";


        // Incoming ETH
        if (
            previousBalance > 0 &&
            currentBalance > previousBalance
        ) {

            const receivedAmount =

                (
                    currentBalance -
                    previousBalance
                ).toFixed(4);

            receivedBox.innerHTML =

                "Incoming Transaction ✅<br><br>" +

                receivedAmount +

                " ETH Received";

            receivedBox.className =
                "box success";

            addHistory(
                "Received",
                receivedAmount
            );
        }


        // Sent ETH
        if (
            previousBalance > 0 &&
            currentBalance < previousBalance
        ) {

            const sentAmount =

                (
                    previousBalance -
                    currentBalance
                ).toFixed(4);

            receivedBox.innerHTML =

                "ETH Sent 📤<br><br>" +

                sentAmount +

                " ETH Sent";

            receivedBox.className =
                "box info";

            addHistory(
                "Sent",
                sentAmount
            );
        }

        previousBalance =
            currentBalance;

    } catch (error) {

        console.log(error);
    }
}


// Send ETH
sendBtn.onclick = async () => {

    try {

        // Auto Connect
        if (!account) {

            await connectMetaMask();

            if (!account) return;
        }

        const receiver =
            document.getElementById(
                "receiver"
            ).value.trim();

        const amount =
            document.getElementById(
                "amount"
            ).value;

        // Validation
        if (
            !receiver ||
            receiver.length !== 42 ||
            !receiver.startsWith("0x")
        ) {

            updateStatus(
                "Invalid Receiver Address",
                "error"
            );

            return;
        }

        if (
            !amount ||
            Number(amount) <= 0
        ) {

            updateStatus(
                "Enter Valid Amount",
                "error"
            );

            return;
        }

        // Convert ETH -> Wei
        const weiValue =

            BigInt(
                Math.floor(
                    Number(amount)
                    * 1e18
                )
            );

        const transaction = {

            from: account,

            to: receiver,

            value:
            "0x" +
            weiValue.toString(16)
        };

        updateStatus(

            "Waiting For MetaMask Confirmation...",

            "info"
        );

        // Send Transaction
        const txHash =
            await ethereum.request({

                method:
                "eth_sendTransaction",

                params:
                [transaction]
            });

        updateStatus(

            "Transaction Successful ✅<br><br>" +

            txHash,

            "success"
        );

        // Force Refresh Balance
        setTimeout(async () => {

            await updateBalance();

        }, 2000);

    } catch (error) {

        console.log(error);

        updateStatus(

            "Transaction Failed ❌<br><br>" +

            error.message,

            "error"
        );
    }
};


// Detect Account Change
if (window.ethereum) {

    ethereum.on(

        "accountsChanged",

        async function(accounts){

            account = accounts[0];

            accountBox.innerHTML =

                "Account Changed:<br><br>" +

                account;

            previousBalance = 0;

            await updateBalance();
        }
    );
}


// Refresh Balance Every 2 Seconds
setInterval(async () => {

    if (account) {

        await updateBalance();
    }

}, 2000);