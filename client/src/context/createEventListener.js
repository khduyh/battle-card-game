import { ethers } from "ethers";
import { ABI } from "../contract";
import { playAudio, sparcle } from '../utils/animation';
import { defenseSound } from "../assets";

const AddNewEvent = (eventFilter, provider, cb) => {
    provider.removeListener(eventFilter); //not have multiple listeners for the same event

    provider.on(eventFilter, (logs) => {
      const parsedLog = (new ethers.utils.Interface(ABI)).parseLog(logs);
      cb(parsedLog);
    })  
}

const getCoords = (cardRef) => {
  const { left, top, width, height } = cardRef.current.getBoundingClientRect();

  return {
    pageX: left + width / 2,
    pageY: top + height / 2.25,
  };
};

const emptyAccount = '0x0000000000000000000000000000000000000000';

export const createEventListeners = ({ navigate, contract, provider, walletAddress, setShowAlert, setUpdateGameData, player1Ref, player2Ref }) => {
  const isMe = (address) => !!walletAddress && address.toLowerCase() === walletAddress.toLowerCase();

  const NewPlayerEventFilter = contract.filters.NewPlayer();

  AddNewEvent(NewPlayerEventFilter, provider, ({ args }) => {
    console.log('New player created!', args);

    if(isMe(args.owner)) {
      setShowAlert({
        status: true,
        type: 'success',
        message: "Player has been successfully registered"
      })
    }
  });

  const NewGameTokenEventFilter = contract.filters.NewGameToken();
  AddNewEvent(NewGameTokenEventFilter, provider, ({ args }) => {
    console.log('New game token created!', args);

    if(isMe(args.owner)) {
      setShowAlert({
        status: true,
        type: 'success',
        message: 'Player game token has been successfully created!'
      })

      navigate('/create-battle');
    }
  })


  const NewBattleEventFilter = contract.filters.NewBattle();
  AddNewEvent(NewBattleEventFilter, provider, ({ args }) => {
    console.log('New battle started!', args, walletAddress);

    if(isMe(args.player1) || isMe(args.player2)) {
      navigate(`/battle/${args.battleName}`)
    }

    setUpdateGameData((prevUpdateGameData) => prevUpdateGameData + 1);
  });


  const BattleMoveEventFilter = contract.filters.BattleMove();

  AddNewEvent(BattleMoveEventFilter, provider, ({ args }) => {
    console.log('Battle move initiated', args);
  });


  const RoundEndedEventFilter = contract.filters.RoundEnded();
  AddNewEvent(RoundEndedEventFilter, provider, ({ args }) => {
    console.log('Round ended!', args, walletAddress);

    for (let i = 0; i < args.damagedPlayers.length; i += 1) {
      if (args.damagedPlayers[i] !== emptyAccount) {
        if (isMe(args.damagedPlayers[i])) {
          sparcle(getCoords(player1Ref));
        } else {
          sparcle(getCoords(player2Ref));
        }
      } else {
        playAudio(defenseSound);
      }
    }

    setUpdateGameData((prevUpdateGameData) => prevUpdateGameData + 1);
  });


  //* end battle eventlistener
  const BattleEndedEventFilter = contract.filters.BattleEnded();
  AddNewEvent(BattleEndedEventFilter, provider, ({ args }) => {
    console.log('Battle ended!', args, walletAddress);

    if(args.winner === emptyAccount) {
      // nobody joined: the creator cancelled, this is not a defeat
      if(isMe(args.loser)) setShowAlert({ status: true, type: 'info', message: 'Battle cancelled' });
    } else if(isMe(args.winner)) {
      setShowAlert({ status: true, type: 'success', message: 'You won!' })
    } else if (isMe(args.loser)) {
      setShowAlert({ status: true, type: 'failure', message: 'You lost!' })
    }

    setUpdateGameData((prevUpdateGameData) => prevUpdateGameData + 1);
    if(isMe(args.winner) || isMe(args.loser)) navigate('/create-battle');
  });
}